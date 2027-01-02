/* ============================================================
   DECOR3 — natura realistă: dealuri, pajiști, nori, soare și plante modelate 3D și randate (documentar/vg)
   Înlocuiește desenele lui Art.land / field / cloud / star / smoke și plantele din Creatures, cu aceleași apeluri.
   Până se încarcă o imagine (sau cu ?clasic) rămâne desenul vechi. Sursele: documentar/surse/vg.
   ============================================================ */
(function () {
  const A = window.Art, C = window.Creatures; if (!A || !A.REAL || !A.land) return;
  const hexa = (q) => { const m = /rgb\w*\((\d+),\s*(\d+),\s*(\d+)/.exec(q); return m ? [+m[1], +m[2], +m[3]] : A.hex(q) || [128, 128, 128]; }, rgba = (q, a) => 'rgba(' + hexa(q).join(',') + ',' + a + ')', mix = (a, b, u) => { const p = hexa(a), q = hexa(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',') + ')'; };
  const TAU = Math.PI * 2, TW = 1600, TH = 250, BASE = 240, IMG = {}; let tm = 0;
  /* plantă: [lățime, înălțime imagine, sol x, sol y] */
  const Q = {"acacia": [520, 326, 0.537, 0.988], "brad": [520, 910, 0.46, 0.988], "brad2": [520, 1082, 0.462, 0.989], "bradnins": [520, 762, 0.487, 0.986], "charnia": [460, 924, 0.5, 0.981], "cicas": [520, 415, 0.51, 0.979], "cooksonia": [460, 307, 0.477, 0.976], "copac2": [520, 439, 0.604, 0.983], "coral_mov": [460, 290, 0.508, 0.956], "coral_portocaliu": [460, 301, 0.518, 0.958], "coral_roz": [460, 291, 0.508, 0.964], "feriga": [520, 234, 0.489, 0.609], "ferigaarb": [520, 663, 0.525, 0.988], "floare_alb": [460, 627, 0.467, 0.988], "floare_galben": [460, 623, 0.467, 0.988], "floare_mov": [460, 623, 0.466, 0.988], "floare_rosu": [460, 625, 0.467, 0.988], "floare_roz": [460, 625, 0.466, 0.988], "grau": [520, 624, 0.543, 0.98], "iarba": [520, 315, 0.492, 0.974], "iarna": [520, 494, 0.462, 0.975], "kelp": [460, 776, 0.474, 0.986], "lepido": [437, 1100, 0.547, 0.988], "mar": [520, 483, 0.541, 0.981], "mesteacan": [520, 491, 0.527, 0.99], "muschi": [460, 181, 0.506, 0.848], "palmier": [520, 854, 0.326, 0.988], "palmier2": [520, 706, 0.404, 0.988], "plop": [520, 1058, 0.529, 0.987], "primavara": [520, 480, 0.461, 0.976], "savana": [520, 318, 0.511, 0.976], "stejar": [520, 476, 0.466, 0.976], "stroma": [460, 205, 0.474, 0.956], "toamna": [520, 478, 0.463, 0.976]};
  /* ce era pregătit cu desenul vechi se redesenează când sosesc imaginile */
  const gata = () => { clearTimeout(tm); tm = setTimeout(() => { A.flush(); window.dispatchEvent(new Event('resize')); }, 120); };
  function im(f, liv) {
    const r = IMG[f] || (IMG[f] = {});
    if (!r.cer) { r.cer = 1; const i = new Image(); i.decoding = 'async'; i.onload = () => { (i.decode ? i.decode() : Promise.resolve()).catch(() => { }).then(() => { r.img = i; A.vgN = (A.vgN || 0) + 1; if (!liv) gata(); }); }; i.onerror = () => { r.nu = 1; }; i.src = 'documentar/' + (f.indexOf('/') < 0 ? 'vg/' : '') + f + '.webp'; }
    return r.img;
  }
  /* ---------- dealurile ---------- */
  const SEZ = { toamna: 'toamna', iarna: 'iarna', vulcan: 'toamna' };
  const TON = { primavara: [['source-atop', 'rgba(190,225,110,0.16)']], amurg: [['source-atop', 'rgba(58,52,104,0.5)']], furtuna: [['source-atop', 'rgba(44,56,74,0.6)']], lavanda: [['source-atop', 'rgba(150,118,190,0.2)']], vulcan: [['source-atop', 'rgba(104,86,112,0.45)']], litoral: [['source-atop', 'rgba(190,220,220,0.14)']] };
  const land0 = A.land, field0 = A.field;
  function placa(nm, wild, pal, res) {
    const sz = SEZ[pal] || 'vara', f = 's_' + nm + '_' + (nm === 'ridge' ? 'wild' : wild ? 'wild' : 'sat') + '_' + (nm === 'ridge' && sz === 'toamna' ? 'vara' : sz), i = im(f); if (!i) return null;
    return A.cached('l3' + f + (TON[pal] ? pal : ''), TW * res, TH * res, (c, w, h) => {
      c.imageSmoothingQuality = 'high'; c.drawImage(i, 0, 0, w, h);
      for (const [op, col] of TON[pal] || []) { c.globalCompositeOperation = op; c.fillStyle = col; c.fillRect(0, 0, w, h); }
      /* ceața depărtării: baza fiecărui plan se pierde ușor în aer */
      const q = { ridge: 0.5, fields: 0.16, near: 0 }[nm]; if (q) { const g = c.createLinearGradient(0, h * 0.3, 0, h); const cc = pal === 'furtuna' || pal === 'amurg' ? '80,88,120,' : '205,222,230,'; g.addColorStop(0, 'rgba(' + cc + '0)'); g.addColorStop(1, 'rgba(' + cc + q + ')'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h); }
    });
  }
  A.land = function (ctx, x0, x1, gy, s, scroll, o) {
    o = o || {}; const wild = o.kind === 'wild', T = ctx.getTransform(), res = Math.min(1.8, Math.max(0.25, Math.ceil(s * Math.hypot(T.a, T.b) * 4) / 4)), L = [];
    for (const [nm, par] of [['ridge', 0.05], ['fields', 0.17], ['near', 0.45]]) { if (o.skip === nm || (o.only && o.only !== nm)) continue; L.push([placa(nm, wild, o.pal, res), par]); }
    if (L.some((l) => !l[0])) return land0(ctx, x0, x1, gy, s, scroll, o);
    for (const [p, par] of L) { const w = TW * s, off = (((scroll || 0) * par + (o.shift || 0) * s) % w + w) % w; for (let x = x0 - off; x < x1; x += w) if (x + w > x0) ctx.drawImage(p, x, gy - BASE * s, w + 0.6, TH * s); }
  };
  /* ---------- pajiștea ---------- */
  A.field = function (ctx, x0, x1, gy, y1, s, scroll, o) {
    o = o || {}; const t = hexa(o.top || '#7cab57'), cald = t[0] > t[1] + 8, i = im('s_pajiste_sat_' + (cald ? 'toamna' : 'vara')); if (!i) return field0(ctx, x0, x1, gy, y1, s, scroll, o);
    const w = TW * s * 0.8, h = Math.max(1, w * i.height / i.width), off = ((scroll || 0) % w + w) % w; ctx.save(); ctx.beginPath(); ctx.rect(x0, gy, x1 - x0, y1 - gy); ctx.clip(); ctx.fillStyle = cald ? '#5d5526' : '#2f4a1c'; ctx.fillRect(x0, gy, x1 - x0, y1 - gy);
    /* iarba din față e mai mare: rânduri suprapuse, tot mai apropiate */
    for (let k = 0, y = gy; y < y1 && k < 4; y += h * (0.72 + k * 0.5), k++) { const ww = w * (1 + k * 0.7), hh = h * (1 + k * 0.7), of = off * (1 + k * 0.35) + k * 311 * s; for (let x = x0 - ((of % ww) + ww) % ww; x < x1; x += ww) if (k) ctx.drawImage(tivit(i, cald), x, y - hh * 0.1, ww + 0.6, hh); else ctx.drawImage(i, x, y, ww + 0.6, hh); }
    if (o.top) { const g = ctx.createLinearGradient(0, gy, 0, gy + 260 * s); g.addColorStop(0, rgba(o.top, 0.3)); g.addColorStop(1, rgba(o.bot || o.top, 0.42)); ctx.fillStyle = g; ctx.fillRect(x0, gy, x1 - x0, y1 - gy); }
    ctx.restore();
  };
  const tivit = (i, v) => A.cached('tiv' + v, i.width, i.height, (c, w, h) => { c.drawImage(i, 0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h * 0.22); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(0, 0, w, h * 0.22); });
  /* ---------- soluri întregi: nisip, gheață, savană, fundul mării ---------- */
  A.vgN = A.vgN || 0;
  /* fâșia n (1600 unități pe lat) cu marginea de sus la y, repetată între x0 și x1; înălțimea cerută se acoperă cu rânduri; ton = culoare deasupra. false dacă nu e încărcată */
  A.strat = function (ctx, n, x0, x1, y, y1, s, o) {
    o = o || {}; const i0 = im('s_pajiste_' + n + '_vara'); if (!i0) return false;
    const i = o.ton ? A.cached('st' + n + o.ton.join(), i0.width, i0.height, (c, w, h) => { c.drawImage(i0, 0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, o.ton[0]); g.addColorStop(1, o.ton[1]); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h); }) : i0;
    const w = TW * s, h = w * i.height / i.width, of = (((o.off || 0) * s) % w + w) % w;
    ctx.save(); ctx.imageSmoothingQuality = 'high'; for (let k = 0, yy = y; yy < y1 && k < 4; yy += h * (k ? 1.05 : 0.8), k++) { const m = k ? 1.35 : 1; for (let x = x0 - ((of + k * 437 * s) % (w * m)); x < x1; x += w * m) ctx.drawImage(k ? tivit(i, n + (o.ton ? o.ton.join() : '')) : i, x, yy - (k ? h * 0.1 : 0), w * m + 0.6, h * m); }
    ctx.restore(); return true;
  };
  /* imagine din documentar/vg după nume (sau null până se încarcă) */
  A.vg = (n) => im(n) || null;
  /* ---------- șoseaua: asfalt randat, acostament de pietriș, linii vopsite ---------- */
  /* se întinde între y0 și y1 (cu tot cu acostament); off = cât a mers drumul, în unitățile lui ctx; o.linii:false = fără linii; o.oras = fără acostament. false dacă nu e încărcată.
     o.per = distanța dintre două linii întrerupte; implicit se ține proporția imaginii */
  A.drum = function (ctx, x0, x1, y0, y1, off, o) {
    o = o || {}; const i = im(o.linii === false ? 's_drum0' : 's_drum'); if (!i) return false; const sy = o.oras ? i.height * 0.13 : 0, sh = i.height - 2 * sy, h = y1 - y0, w = i.width * (o.per ? o.per / 200 : h / sh), f = ((off || 0) % w + w) % w;
    ctx.save(); ctx.imageSmoothingQuality = 'high'; for (let x = x0 - f; x < x1; x += w) if (x + w > x0) ctx.drawImage(i, 0, sy, i.width, sh, x, y0, w + 0.6, h);
    if (o.ton) { ctx.beginPath(); ctx.rect(x0, y0 + h * (o.oras ? 0 : 0.11), x1 - x0, h * (o.oras ? 1 : 0.78)); ctx.fillStyle = o.ton; ctx.fill(); } ctx.restore(); return true;
  };
  /* ---------- obiecte tehnice modelate și randate pe piese (documentar/bi; sursa: surse/ob/bici.py) ----------
     piesă: [colț x, colț y, lățime, înălțime] față de axul ei, în unitățile în care a fost modelată; A.piese(nume…) = true când sunt toate încărcate */
  const BQ = {"brat": [-7.0, -8.6, 13.9, 63.2], "cadru": [-222.0, -279.5, 395.5, 203.0], "cauciuc": [-102.3, -102.3, 204.6, 204.5], "cc_bat": [-92.8, -214.0, 185.6, 406.0], "cc_bec": [-157.0, -182.0, 314.0, 344.0], "cc_bec1": [-157.0, -182.0, 314.0, 344.0], "cc_buz": [-157.0, -182.0, 314.0, 344.0], "cc_ciocan": [-3.7, -55.0, 131.7, 110.1], "cc_fan": [-157.0, -182.0, 314.0, 344.0], "cc_gong": [-108.0, -108.0, 216.0, 216.0], "cc_gratar": [-118.2, -118.2, 236.4, 236.4], "cc_intr": [-187.0, -59.0, 374.0, 118.0], "cc_led": [-157.0, -182.0, 314.0, 344.0], "cc_led1": [-157.0, -182.0, 314.0, 344.0], "cc_maneta": [-10.5, -21.8, 379.5, 43.6], "cc_pale": [-114.3, -113.7, 228.7, 228.1], "cc_rez": [-157.0, -182.0, 314.0, 344.0], "foaie34": [-37.0, -36.9, 74.0, 73.7], "foaie50": [-52.2, -52.1, 104.4, 104.2], "manivela": [-9.0, -7.7, 68.0, 15.4], "pedala": [-20.0, -6.7, 40.0, 13.4], "pin13": [-16.7, -17.0, 33.7, 33.9], "pin17": [-20.6, -20.8, 41.4, 41.6], "pin21": [-24.4, -24.6, 49.1, 49.2], "pin26": [-29.4, -29.2, 58.8, 58.4], "pin32": [-35.1, -35.1, 70.2, 70.2], "rotita": [-12.7, -13.1, 25.9, 26.2], "spite": [-86.1, -86.1, 172.2, 172.2], "sub_corp": [-218.0, -165.0, 411.3, 259.4], "sub_sfera": [-13.0, -103.0, 136.0, 136.0], "vas": [-387.0, -407.0, 796.7, 484.0]};
  A.piese = function () { let ok = true; for (const n of arguments) if (!im('bi/' + n, 1)) ok = false; return ok; };
  A.piesa = function (ctx, n, x, y, a, s) { const q = BQ[n], i = im('bi/' + n, 1); if (!i || !q) return false; ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s) ctx.scale(s, s); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(i, q[0], q[1], q[2], q[3]); ctx.restore(); return true; };
  /* ---------- umbra de contact: miez închis chiar sub obiect + penumbră moale, aceeași peste tot ---------- */
  const um = () => A.cached('umb3', 256, 64, (c, w, h) => { c.translate(w / 2, h / 2); c.scale(1, h / w); const g = c.createRadialGradient(0, 0, 0, 0, 0, w / 2); [[0, 1], [0.35, 0.86], [0.6, 0.48], [0.8, 0.16], [1, 0]].forEach(([p, a]) => g.addColorStop(p, 'rgba(14,16,20,' + a + ')')); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w / 2, 0, TAU); c.fill(); });
  A.umbra = function (ctx, x, y, rx, ry, a) { if (!(rx > 0)) return; const g = ctx.globalAlpha; a = a === undefined ? 0.3 : a; ctx.globalAlpha = g * Math.min(1, a * 1.15); ctx.drawImage(um(), x - rx * 1.12 + rx * 0.05, y - ry * 1.15, rx * 2.24, ry * 2.3); ctx.globalAlpha = g * Math.min(1, a * 0.95); ctx.drawImage(um(), x - rx * 0.86, y - ry * 0.62, rx * 1.72, ry * 1.24); ctx.globalAlpha = g; };
  A.groundShadow = A.umbra;
  /* ---------- norii ---------- */
  const cloud0 = A.cloud;
  A.cloud = function (ctx, x, y, s, a, tint) {
    if (!(s > 0.5)) return; const v = Math.abs(Math.round(s * 7.3)) % 3, i = im('nor' + v, 1); if (!i) return cloud0(ctx, x, y, s, a, tint);
    const p = tint ? A.cached('n3' + v + tint, i.width, i.height, (c, w, h) => { c.drawImage(i, 0, 0, w, h); c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0, w, h); }) : i;
    const w = s * 3.05, h = w * i.height / i.width; ctx.save(); ctx.globalAlpha *= a === undefined ? 0.95 : a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(p, x - w / 2, y + 0.52 * s - h * 0.93, w, h); ctx.restore();
  };
  /* nor care se întunecă treptat (nor de ploaie): aceeași randare, trecută în gri-albastru */
  A.nor = function (ctx, x, y, s, a, dark, lit) {
    if (!A.REAL) return false; const i = im('nor' + (Math.abs(Math.round(s * 7.3)) % 3), 1); if (!i) return false; const d = Math.max(0, Math.min(1, dark || 0)), w = s * 3.3, h = w * i.height / i.width; if (!(s > 0.5)) return true;
    const inchis = A.cached('norN' + Math.abs(Math.round(s * 7.3)) % 3, i.width, i.height, (c, W, H) => { c.drawImage(i, 0, 0, W, H); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8d97a8'); g.addColorStop(1, '#3c4456'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-in'; c.drawImage(i, 0, 0, W, H); });
    ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingQuality = 'high'; const X = x - w / 2, Y = y + 0.56 * s - h * 0.93; ctx.drawImage(i, X, Y, w, h); if (d > 0.01) { ctx.globalAlpha *= d; ctx.drawImage(inchis, X, Y, w, h); } ctx.restore(); return true;
  };
  /* ---------- Soarele și stelele: miez orbitor, granulație, margine mai închisă, coroană ---------- */
  function zgomot(n, sd) { return A.cached('zg' + n + sd, n, n, (c) => { const d = c.createImageData(n, n), g = 24, r = (x, y) => { const q = Math.sin(((x % g) + g) % g * 127.1 + ((y % g) + g) % g * 311.7 + sd) * 43758.5453; return q - Math.floor(q); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let d1 = 9, d2 = 9; const u = x / n * g, v = y / n * g, a = Math.floor(u), b = Math.floor(v); for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const q = Math.hypot(a + k + r(a + k, b + j) - u, b + j + r(a + k + 57, b + j + 13) - v); if (q < d1) { d2 = d1; d1 = q; } else if (q < d2) d2 = q; } const m = Math.min(1, (d2 - d1) * 2.6), w = 0.5 + 0.5 * Math.sin(x / n * TAU * 2 + Math.sin(y / n * TAU * 3) * 1.5), i = (y * n + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * (0.35 + 0.65 * m) * (0.75 + 0.25 * w); d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }); }
  const star0 = A.star;
  A.star = function (ctx, cx, cy, R, t, cols, o) {
    o = o || {}; if (!(R > 0.3)) return; const len = o.len === undefined ? 1 : o.len, k = (q, a) => rgba(q, a), px = R * Math.hypot(ctx.getTransform().a, ctx.getTransform().b);
    const ste = im('x_stea', 1), cor = im('x_corona', 1);
    if (ste && cor && !o.face && px > 7) {
      /* stea văzută de aproape: halou, coroană randată (două straturi care se rotesc invers), fața cu granule și erupții, marginea mai roșie */
      const tenta = (q) => A.cached('cor' + q, 450, 450, (c, w, h) => { c.drawImage(cor, 0, 0, w, h); c.globalCompositeOperation = 'source-in'; c.fillStyle = q; c.fillRect(0, 0, w, h); });
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingQuality = 'high'; const H0 = R * (2.3 + len * 1.6), g = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, H0); g.addColorStop(0, k(cols[2], 0.34)); g.addColorStop(0.25, k(cols[3], 0.15)); g.addColorStop(1, k(cols[3], 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, H0, 0, TAU); ctx.fill();
      const e = 0.55 + len * 0.75, al = ctx.globalAlpha; for (const [q, sp, m, a] of [[cols[2], 0.02, 1, 0.75], [cols[1], -0.013, 0.93, 0.55]]) { const d = R * 2 / 0.72 * m * (1 + 0.012 * Math.sin(t * 0.7 + m * 9)); ctx.save(); ctx.globalAlpha = al * Math.min(1, a * e); ctx.translate(cx, cy); ctx.rotate(t * sp + m * 5); ctx.drawImage(tenta(mix(q, '#ffffff', 0.15)), -d / 2, -d / 2, d, d); ctx.restore(); }
      ctx.restore();
      const fata = A.cached('fata' + cols.join(), 512, 512, (c, w) => { const r = w / 2; c.beginPath(); c.arc(r, r, r - 1, 0, TAU); let q = c.createRadialGradient(r, r, 0, r, r, r); q.addColorStop(0, mix(cols[0], '#ffffff', 0.2)); q.addColorStop(0.55, mix(cols[1], cols[0], 0.5)); q.addColorStop(0.86, cols[2]); q.addColorStop(1, mix(cols[2], cols[3], 0.75)); c.fillStyle = q; c.fill(); c.globalCompositeOperation = 'overlay'; c.drawImage(ste, 0, 0, w, w); c.globalAlpha = 0.85; c.drawImage(ste, 0, 0, w, w); c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'; q = c.createRadialGradient(r, r, r * 0.93, r, r, r); q.addColorStop(0, k(cols[1], 0)); q.addColorStop(1, k(cols[1], 0.5)); c.fillStyle = q; c.beginPath(); c.arc(r, r, r - 1, 0, TAU); c.fill(); });
      ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.translate(cx, cy); ctx.rotate(t * 0.012); ctx.drawImage(fata, -R, -R, R * 2, R * 2); ctx.rotate(-t * 0.03 + 2); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.16 + 0.05 * Math.sin(t * 0.6); ctx.beginPath(); ctx.arc(0, 0, R * 0.985, 0, TAU); ctx.clip(); ctx.drawImage(fata, -R, -R, R * 2, R * 2); ctx.restore();
      return;
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const Rc = R * (1.7 + len * 1.5), pul = 1 + 0.03 * Math.sin(t * 1.3);
    let g = ctx.createRadialGradient(cx, cy, R * 0.86, cx, cy, Rc * pul); g.addColorStop(0, k(cols[1], 0.75)); g.addColorStop(0.1, k(cols[2], 0.42)); g.addColorStop(0.4, k(cols[3], 0.13)); g.addColorStop(1, k(cols[3], 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Rc * pul, 0, TAU); ctx.fill();
    /* razele coroanei: fire subțiri care pâlpâie */
    if (px > 14 && !o.face) { ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU + Math.sin(i * 7.7) * 0.08 + t * 0.01, l = R * (0.18 + len * 0.55 * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.4 + t * 0.35)))), x = Math.cos(a), y = Math.sin(a), q = ctx.createLinearGradient(cx + x * R * 0.96, cy + y * R * 0.96, cx + x * (R + l), cy + y * (R + l)); q.addColorStop(0, k(cols[1], 0.1)); q.addColorStop(1, k(cols[3], 0)); ctx.strokeStyle = q; ctx.lineWidth = R * 0.075; ctx.beginPath(); ctx.moveTo(cx + x * R * 0.96, cy + y * R * 0.96); ctx.lineTo(cx + x * (R + l), cy + y * (R + l)); ctx.stroke(); } }
    ctx.restore(); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU);
    /* Soarele de pe cer: orbitor, cu marginea topită în lumină */
    if (o.face) { g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.12); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, mix(cols[0], '#ffffff', 0.78)); g.addColorStop(0.86, mix(cols[0], '#ffffff', 0.35)); g.addColorStop(1, rgba(cols[1], 0)); ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.restore(); return; }
    g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, mix(cols[0], '#ffffff', 0.55)); g.addColorStop(0.62, mix(cols[0], '#ffffff', 0.18)); g.addColorStop(0.88, cols[1]); g.addColorStop(1, cols[2]); ctx.fillStyle = g; ctx.fill();
    if (px > 20 && !o.face) { ctx.clip(); const z = zgomot(256, 3), m = R * 2.3, d = (t * R * 0.012) % m; ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha *= 0.26; for (let x = -1; x < 2; x++) ctx.drawImage(z, cx - m / 2 + x * m + d, cy - m / 2, m + 0.5, m); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.55; ctx.drawImage(z, cx - m * 0.62 - d * 0.1, cy - m * 0.6, m * 1.25, m * 1.25); }
    ctx.restore();
  };
  /* ---------- cerul instelat: Calea Lactee, aceeași în toate scenele din spațiu; o nuanță după modul ---------- */
  A.cerSpatiu = function (c, W, H, id) {
    const i = im('x_cer'); if (!i) return false; const m = Math.max(W / i.width, H / i.height), w = i.width * m, h = i.height * m; c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(i, (W - w) / 2, (H - h) / 2, w, h);
    const n = { explosions: 'rgba(120,40,110,0.20)', gravity: 'rgba(20,90,110,0.18)', blackhole: 'rgba(60,30,20,0.2)' }[id]; if (n) { c.globalCompositeOperation = 'screen'; c.fillStyle = n.replace(/[\d.]+\)$/, (q) => (q.slice(0, -1) * 0.45) + ')'); c.fillRect(0, 0, W, H); }
    c.restore(); A.vignette(c, W, H, 0.3); return true;
  };
  /* ---------- fumul: rotocoale moi ---------- */
  A.smoke = function (ctx, x, y, r, col, rot) {
    if (!(r > 0.4)) return; const p = A.cached('fum' + col, 160, 160, (c, n) => { let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const a = R() * TAU, d = Math.sqrt(R()) * n * 0.27, q = n * (0.10 + R() * 0.13), X = n / 2 + Math.cos(a) * d, Y = n / 2 + Math.sin(a) * d, v = ((u) => mix(col, u > 0 ? '#ffffff' : '#000000', Math.abs(u)))((0.5 - Y / n) * 0.7 + (R() - 0.5) * 0.14), g = c.createRadialGradient(X - q * 0.25, Y - q * 0.3, 0, X, Y, q); g.addColorStop(0, rgba(v, 0.55)); g.addColorStop(0.5, rgba(v, 0.3)); g.addColorStop(1, rgba(v, 0)); c.fillStyle = g; c.fillRect(0, 0, n, n); } });
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(rot || 0) * 0.5); const w = r * 3.3; ctx.drawImage(p, -w / 2, -w / 2, w, w); ctx.restore();
  };
  /* ---------- plantele ---------- */
  const has = (...l) => l[Math.abs(Math.round(l.pop())) % l.length];
  const hue = (c) => { const q = hexa(c), m = Math.max(q[0], q[1], q[2]), n = Math.min(q[0], q[1], q[2]), d = m - n || 1; let h = m === q[0] ? (q[1] - q[2]) / d : m === q[1] ? 2 + (q[2] - q[0]) / d : 4 + (q[0] - q[1]) / d; return [(h * 60 + 360) % 360, d / (m || 1), m]; };
  const fl = (c) => { const [h, s] = hue(c || '#ff7fb0'); return s < 0.18 ? 'alb' : h < 18 || h > 352 ? 'rosu' : h < 75 ? 'galben' : h > 235 && h < 300 ? 'mov' : 'roz'; };
  /* [imaginea, înălțimea (unități), mișcarea la vânt] */
  const PL = {
    tree: (o) => { if (o.v === 'acacia') return ['acacia', 92, 0.01]; if (o.fruit) return ['mar', 92, 0.012]; const [h, s, m] = hue(o.color || '#4a9a3e'); if (o.color && (h > 300 || h < 8) && m > 190) return ['primavara', 94, 0.012]; if (o.color && h < 58) return ['toamna', 96, 0.012]; if (o.color && m > 215 && s < 0.2) return ['iarna', 94, 0.008]; return [has('stejar', 'copac2', o.seed || 0), 98, 0.012]; },
    conifer: (o) => [o.snow ? 'bradnins' : has('brad', 'brad2', o.seed || 0), 106, 0.01],
    palm: (o) => ({ treefern: ['ferigaarb', 118, 0.014], lepido: ['lepido', 126, 0.008], cycad: ['cicas', 78, 0.012] })[o.v] || [has('palmier', 'palmier2', o.seed || 0), 122, 0.018],
    fern: () => ['feriga', 84, 0.02], grass: (o) => { if (o.v === 'grain') return ['grau', 96, 0.04]; const h = hue(o.color || '#6aa83a')[0]; return [h < 62 ? 'savana' : 'iarba', 88, 0.045]; },
    flower: (o) => ['floare_' + fl(o.color), 100, 0.035], sprout: (o) => o.v === 'cooksonia' ? ['cooksonia', 74, 0.02] : ['muschi', 40, 0],
    algae: () => ['kelp', 112, 0.07], coral: (o) => { const h = hue(o.color || '#ff7f6e')[0]; return ['coral_' + (h > 14 && h < 70 ? 'portocaliu' : h > 220 && h < 325 ? 'mov' : 'roz'), 74, 0]; }, stroma: () => ['stroma', 54, 0], charnia: () => ['charnia', 98, 0.03]
  };
  if (C) {
    const noi = {};
    for (const n in PL) { const vechi = C[n]; if (!vechi) continue;
      noi[n] = C[n] = function (ctx, x, y, size, t, o) {
        o = o || {}; const [f, H, v] = PL[n](o), q = Q[f], i = q && im('p_' + f, 1); if (!i) return vechi(ctx, x, y, size, t, o);
        const h = H * size / 100 / q[3], w = h * q[0] / q[1], sg = o.face !== undefined ? o.face : o.flip ? -1 : 1; ctx.save(); ctx.translate(x, y); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; if (o.rot) ctx.rotate(o.rot * (sg < 0 ? -1 : 1)); ctx.scale(Math.abs(sg) < 0.06 ? 0.06 : sg, 1);
        /* vântul: înclinare crescătoare spre vârf (fâșii), nu o rotire rigidă */
        const am = v * (n === 'algae' ? 1 : o.wind === undefined ? 1 : o.wind), s0 = o.seed || 0, px = h * Math.hypot(ctx.getTransform().c, ctx.getTransform().d); ctx.imageSmoothingQuality = 'high';
        if (am < 0.015 || px < 46) { ctx.transform(1, 0, -Math.sin((t || 0) * 1.1 + s0 * 1.7) * am, 1, 0, 0); ctx.drawImage(i, -w * q[2], -h * q[3], w, h); }
        else { const N = Math.min(28, Math.max(8, Math.round(px / 9))), ih = i.height / N, dh = h / N; for (let k = 0; k < N; k++) { const u = 1 - (k + 0.5) / N, dx = h * am * (u * u * Math.sin((t || 0) * 1.25 + s0 * 1.7 - u * 2) + 0.25 * u * Math.sin((t || 0) * 2.3 + s0)); ctx.drawImage(i, 0, k * ih, i.width, Math.min(ih + 1, i.height - k * ih), -w * q[2] + dx, -h * q[3] + k * dh, w, dh + Math.min(1, dh / ih)); } }
        ctx.restore();
      }; }
  }
})();
