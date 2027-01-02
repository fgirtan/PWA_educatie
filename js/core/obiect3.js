/* ============================================================
   OBIECT3 — obiecte modelate 3D și randate (documentar/ob): Art.ob(ctx, nume, x, y, lățime, înălțime, {ax, ay, rot, flip, a})
   (x, y) = punctul de sprijin; ax, ay = unde e el în imagine (0.5, 1 = mijlocul bazei). Dacă lățimea sau înălțimea e 0, se calculează din proporții.
   Întoarce false cât timp imaginea nu e gata (sau cu ?clasic): atunci modulul folosește desenul lui. Sursele: documentar/surse/ob.
   ============================================================ */
(function () {
  const A = window.Art, IMG = {}, Q = {"acadea": [174, 380], "anticorp": [420, 376], "apa_iarna": [2000, 860], "apa_vara": [2000, 860], "apollo": [900, 357], "auto_roata": [375, 375], "auto_rosu": [1500, 472], "auto_verde": [1500, 472], "av_p": [1700, 776], "bacil": [420, 149], "bacil2": [420, 170], "baie": [1400, 788], "balon": [287, 380], "bat": [420, 65], "bat_toba": [25, 520], "baterie_perete": [269, 480], "bec": [244, 380], "bec1": [244, 380], "bloc_p": [900, 586], "bomboana": [520, 229], "branza": [380, 167], "brat": [1669, 416], "brat_l": [520, 77], "burj": [126, 900], "c_creier": [700, 764], "c_digest": [1000, 1367], "c_ficat": [900, 656], "c_ficat_b": [900, 656], "c_inima": [500, 444], "c_tors": [1000, 1367], "c_vase": [1000, 2472], "cabina": [339, 700], "cactus": [230, 380], "camera": [1400, 788], "camera_c": [1400, 788], "cana": [359, 380], "capsula": [640, 376], "carte": [560, 411], "casa": [900, 898], "casa2": [900, 898], "casa_i": [695, 700], "casa_m": [603, 700], "casa_m2": [603, 700], "casa_n": [900, 898], "casca": [560, 187], "centru": [896, 900], "chiuveta": [799, 235], "ciuperca": [419, 281], "coci": [419, 404], "compresor": [315, 320], "covrig": [380, 337], "creion": [560, 59], "crisalida": [640, 410], "cupola_r": [1000, 1000], "deget": [256, 420], "dinte_i": [492, 900], "dinte_s": [492, 900], "disc_f": [560, 559], "dulap": [250, 320], "eiffel": [487, 900], "etrier": [354, 560], "fereastra_n": [420, 374], "floare_soare": [348, 640], "floare_t": [640, 609], "foto": [747, 900], "frig": [1298, 1300], "frunza_t": [640, 236], "furnica": [900, 391], "galaxie": [900, 900], "galeata": [394, 560], "gard": [640, 256], "gem": [265, 380], "gheata": [520, 431], "gingie": [1000, 156], "gps": [480, 213], "gura_d": [1840, 950], "gura_l": [1840, 950], "gura_limba": [1150, 958], "hala": [520, 340], "heli": [900, 232], "heli_c": [1050, 329], "heli_s": [560, 156], "hom_ardi": [840, 1338], "hom_azi": [840, 1389], "hom_denisova": [849, 1665], "hom_erectus": [831, 1386], "hom_flores": [849, 1467], "hom_habilis": [819, 1356], "hom_heidel": [840, 1650], "hom_lucy": [861, 1365], "hom_naledi": [819, 1353], "hom_neander": [864, 1716], "hom_paran": [1071, 1479], "hom_sahel": [888, 1317], "hom_sapiens": [831, 1680], "hublou": [700, 699], "icre": [640, 436], "inghetata": [236, 380], "intestin": [1500, 496], "iris": [700, 501], "iris_i": [700, 700], "iss": [900, 372], "iss_in": [1700, 952], "ist_avion": [1560, 600], "ist_avion_f": [1560, 600], "ist_bec": [1560, 600], "ist_bec0": [1560, 600], "ist_castel": [1560, 600], "ist_egipt": [1560, 600], "ist_egipt_f": [1560, 600], "ist_gobekli": [1560, 600], "ist_grecia": [1560, 600], "ist_ia": [1560, 600], "ist_industrie": [1560, 600], "ist_industrie_f": [1560, 600], "ist_lab": [1560, 600], "ist_net": [1560, 600], "ist_noapte": [1560, 600], "ist_oras": [1560, 600], "ist_oras_f": [1560, 600], "ist_pestera": [1560, 600], "ist_picturi": [1560, 600], "ist_port": [1560, 600], "ist_roata": [1560, 600], "ist_roata_f": [1560, 600], "ist_roma": [1560, 600], "ist_sat": [1560, 600], "ist_satmare": [1560, 600], "ist_sumer": [1560, 600], "ist_sumer_f": [1560, 600], "ist_tabara": [1560, 600], "ist_tipar": [1560, 600], "ist_tipar_p": [1560, 600], "jupiter": [559, 560], "lamaie": [380, 315], "lapte": [158, 380], "lingura": [560, 87], "lipie": [560, 487], "lumanare": [242, 380], "luna": [700, 699], "luna_sol": [1900, 722], "m_dos": [704, 945], "m_palma": [704, 945], "manta": [1024, 512], "mar": [359, 380], "mare": [1900, 684], "mars": [559, 560], "masinuta": [420, 239], "med_ai": [180, 180], "med_aqueduct": [180, 180], "med_book": [180, 180], "med_bulb": [180, 180], "med_castle": [180, 180], "med_cave": [180, 180], "med_factory": [180, 180], "med_fire": [180, 180], "med_moon": [180, 180], "med_pill": [180, 180], "med_plane": [180, 180], "med_pyramid": [180, 180], "med_ship": [180, 180], "med_tablet": [180, 180], "med_temple": [180, 180], "med_web": [180, 180], "med_wheat": [180, 180], "med_wheel": [180, 180], "mercury": [559, 560], "minge": [378, 380], "modul_lunar": [900, 842], "monede": [420, 220], "monitor": [825, 900], "morcov": [380, 114], "motor0": [1050, 542], "motor1": [1050, 542], "motor2": [1050, 542], "motor3": [1050, 542], "motor4": [1050, 542], "motor5": [1050, 542], "munte_batran": [1089, 288], "munte_everest": [1485, 584], "munte_mauna": [1089, 229], "munte_olimp": [1089, 256], "munte_vulcan": [1089, 387], "nas": [933, 1150], "neb_pl": [900, 900], "neb_sn": [900, 900], "neptune": [559, 560], "neutro": [420, 411], "noptiera": [415, 420], "ochi": [1150, 943], "omida": [640, 206], "oras_b": [1700, 491], "orizont": [1900, 722], "os": [1000, 417], "ou": [420, 231], "ou_frunza": [640, 319], "oua": [380, 245], "pahar": [365, 560], "pana": [520, 122], "papila": [520, 520], "parasute": [640, 517], "pat": [800, 410], "pedala": [215, 560], "pepene": [380, 170], "periuta": [520, 76], "piatra1": [420, 174], "piatra2": [420, 247], "piatra3": [420, 175], "picatura": [559, 560], "piele": [820, 485], "pizza": [276, 380], "placuta": [560, 208], "pompa": [560, 433], "punga": [275, 560], "rbc0": [420, 416], "rbc1": [420, 399], "rbc2": [420, 337], "rbc3": [420, 242], "rbc4": [420, 124], "robinet": [363, 560], "roci": [1024, 1120], "rosie": [380, 299], "rosie_s": [640, 639], "rosie_v": [380, 299], "sac": [308, 700], "saguaro": [454, 799], "samanta": [640, 495], "sapun": [419, 138], "sat": [300, 90], "saturn": [559, 560], "saturn5": [218, 1600], "scut": [314, 420], "spin_p": [694, 900], "suc": [208, 380], "sun": [559, 560], "tableta": [560, 360], "toba": [520, 463], "tobogan": [560, 460], "tromb": [420, 386], "turn_l": [247, 1000], "turn_t": [279, 1000], "uranus": [559, 560], "ureche": [1150, 980], "usa": [312, 560], "usa_f": [264, 900], "velier": [617, 899], "venus": [559, 560], "vierme": [420, 20], "virus": [415, 420], "virus2": [418, 420], "x_astronaut": [461, 900], "x_auto30": [900, 415], "x_barca": [899, 648], "x_caravela": [900, 712], "x_caruta": [900, 263], "x_flyer": [900, 404], "x_loco": [900, 413], "x_petri": [897, 900], "x_roata_f": [1560, 600], "x_roata_l": [900, 899], "x_robot": [604, 900], "x_wilbur0": [602, 900], "x_wilbur1": [595, 900]}; let tm = 0; if (!A) return;
  const gata = () => { A.obN = (A.obN || 0) + 1; clearTimeout(tm); tm = setTimeout(() => { A.flush(); window.dispatchEvent(new Event('resize')); }, 120); };
  function im(n) {
    const r = IMG[n] || (IMG[n] = {});
    if (!r.cer) { r.cer = 1; const i = new Image(); i.decoding = 'async'; i.onload = () => { (i.decode ? i.decode() : Promise.resolve()).catch(() => { }).then(() => { r.img = i; gata(); }); }; i.src = 'documentar/ob/' + n + '.webp'; }
    return r.img;
  }
  A.obImg = (n) => A.REAL && Q[n] ? im(n) : null;
  A.ob = function (ctx, n, x, y, w, h, o) {
    if (!A.REAL || !Q[n]) return false; const i = im(n); if (!i) return false; o = o || {}; const q = Q[n], r = q[1] / q[0]; if (!w) w = h / r; if (!h) h = w * r;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1); if (o.a !== undefined) ctx.globalAlpha *= Math.max(0, Math.min(1, o.a)); ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(i, -w * (o.ax === undefined ? 0.5 : o.ax), -h * (o.ay === undefined ? 1 : o.ay), w, h); ctx.restore(); return true;
  };

  /* ---------- camere: perete + podea; linia podelei cade la yf ---------- */
  const CF = 0.838;
  A.cam = function (ctx, fel, W, H, yf) {
    const i = A.obImg(fel); if (!i) return false; const f = CF, s = Math.max(W / i.width, yf / (f * i.height), (H - yf) / ((1 - f) * i.height)) * 1.02;
    ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(i, (W - i.width * s) / 2, yf - f * i.height * s, i.width * s, i.height * s); ctx.restore(); return true;
  };
  /* ---------- textura n repetată pe orizontală, în drumul curent ---------- */
  /* foc: limbi moi de lumină, adunate (fără contur) */
  A.foc = function (c, x, y, s, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    let g = c.createRadialGradient(x, y - s * 0.5, 0, x, y - s * 0.5, s * 3.2); const f = 0.85 + 0.1 * Math.sin(t * 9) + 0.06 * Math.sin(t * 13.7); g.addColorStop(0, 'rgba(255,150,50,' + 0.34 * f + ')'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(x - s * 3.2, y - s * 3.7, s * 6.4, s * 6.4);
    const p = A.cached('foc3', 64, 64, (k, n) => { const q = k.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, 'rgba(255,226,150,1)'); q.addColorStop(0.3, 'rgba(255,150,40,.75)'); q.addColorStop(0.65, 'rgba(230,60,10,.3)'); q.addColorStop(1, 'rgba(160,20,0,0)'); k.fillStyle = q; k.fillRect(0, 0, n, n); });
    for (let i = 0; i < 26; i++) { const u = (t * (0.9 + 0.35 * ((i * 7) % 5) / 5) + i * 0.381) % 1, a = Math.sin(i * 12.9) * 0.42, r = s * (0.42 * (1 - u) + 0.07), px = x + a * s * (1 - u * 0.75) + Math.sin(t * 5 + i + u * 5) * s * 0.07, py = y - u * s * 1.55 * (1 - 0.35 * Math.abs(a)); c.globalAlpha = Math.min(1, u * 6) * (1 - u) * 0.62; c.drawImage(p, px - r * 0.8, py - r * 1.35, r * 1.6, r * 2.6); }
    c.fillStyle = '#ffb050'; for (let i = 0; i < 7; i++) { const u = (t * 0.32 + i * 0.143) % 1; c.globalAlpha = (1 - u) * 0.9; c.beginPath(); c.arc(x + Math.sin(i * 5 + u * 7) * s * 0.55, y - s * (0.6 + u * 2.4), Math.max(0.5, s * 0.018), 0, 7); c.fill(); }
    c.restore();
  };
  A.palpaie = function (c, x, y, r, t, a) { c.save(); c.globalCompositeOperation = 'lighter'; const f = a * (0.55 + 0.25 * Math.sin(t * 8.3) + 0.2 * Math.sin(t * 12.1 + 1)), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,150,60,' + Math.max(0, f) + ')'); g.addColorStop(1, 'rgba(255,110,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  /* obiect așezat după originea lui din atelier: o = [lățime, înălțime, origine x, origine y, pixeli pe unitate]; m = câți pixeli are unitatea aici */
  A.obk = function (c, n, x, y, m, o, e) { return A.ob(c, n, x, y, o[0] / o[4] * m, 0, Object.assign({ ax: o[2] / o[0], ay: o[3] / o[1] }, e)); };
  /* ---------- marea randată, cu orizontul la hy; fâșiile se leagănă ca valurile ---------- */
  A.mare = function (ctx, W, hy, H, t) {
    const q = A.obImg('mare'); if (!q) return false;
    const h = Math.max(W * q.height / q.width, H - hy), w = h * q.width / q.height, k = q.height / h, n = 26; ctx.save(); ctx.beginPath(); ctx.rect(0, hy, W, H - hy); ctx.clip(); ctx.fillStyle = '#0d3a66'; ctx.fillRect(0, hy, W, H - hy);
    for (let i = 0; i < n; i++) { const u0 = Math.pow(i / n, 1.6), u1 = Math.pow((i + 1) / n, 1.6), y0 = u0 * h, y1 = u1 * h; if (y0 > H - hy) break; const a = 1 + u0 * 9, dx = Math.sin(t * 0.8 - i * 0.55) * a, dy = Math.sin(t * 1.1 - i * 0.8) * a * 0.35; ctx.drawImage(q, 0, y0 * k, q.width, Math.min(q.height - y0 * k, (y1 - y0) * k + 2), (W - w) / 2 + dx - 10, hy + y0 + (i ? dy : 0), w + 20, y1 - y0 + 4); }
    ctx.restore(); return true;
  };
  A.textura = function (ctx, n, x0, x1, y, h) {
    const i = A.obImg(n); if (!i) return false; const w = h * i.width / i.height; ctx.save(); ctx.clip(); let k = Math.floor(x0 / w); for (let x = k * w; x < x1; x += w, k++) { ctx.save(); if (k & 1) { ctx.translate(x * 2 + w, 0); ctx.scale(-1, 1); } ctx.drawImage(i, x - 0.3, y, w + 0.6, h); ctx.restore(); } ctx.restore(); return true;
  };
  /* ---------- roci și manta: straturi care se îndoaie odată cu scoarța ----------
     X = pozițiile coloanelor; Y(b, i) = marginea de sus a stratului b în coloana i; ro = ce rând din textură are fiecare strat (0…6) */
  A.strate = function (ctx, X, Y, ro, o) {
    const im0 = A.obImg('roci'); if (!im0) return false; o = o || {}; const sc = o.sc || 1, of = o.off || 0, rh = im0.height / 7, W = im0.width;
    ctx.save(); ctx.imageSmoothingQuality = 'medium'; const T = ctx.getTransform();
    for (let b = 0; b < ro.length; b++) for (let i = 0; i < X.length - 1; i++) {
      const w = X[i + 1] - X[i], a0 = Y(b, i), a1 = Y(b, i + 1), h0 = Y(b + 1, i) - a0, h1 = Y(b + 1, i + 1) - a1, h = Math.max(h0, h1); if (h < 0.5 || w <= 0) continue;
      let sx = ((X[i] + of) * sc + b * 311) % (W - 40); if (sx < 0) sx += W - 40; const sw = Math.min(w * sc, W - sx), sk = (a1 - a0) / w;
      ctx.setTransform(T.a, T.b + T.d * sk, T.c, T.d, T.a * X[i] + T.c * a0 + T.e, T.b * X[i] + T.d * a0 + T.f); ctx.drawImage(im0, sx, ro[b] * rh + 1, Math.max(1, sw), rh - 2, 0, 0, w + 0.7, h + 0.8);
    }
    ctx.restore(); return true;
  };
  A.manta = function (ctx, x0, x1, y0, y1, t) {
    const i = A.obImg('manta'); if (!i) return false; const h = y1 - y0, w = h * 2.1; ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, h); ctx.clip();
    for (let k = 0; k < 2; k++) { ctx.globalAlpha = k ? 0.5 + 0.12 * Math.sin(t * 0.5) : 1; const m = w * (k ? 1.3 : 1), of = ((k ? -1 : 1) * t * w * 0.006 % m + m) % m; for (let x = x0 - of; x < x1; x += m) ctx.drawImage(i, x, y0 + (k ? Math.sin(t * 0.3) * h * 0.02 - h * 0.03 : 0), m + 0.7, h * (k ? 1.06 : 1)); } ctx.restore(); return true;
  };
  /* munte modelat: (x, y) = mijlocul poalelor, h = înălțimea vârfului deasupra poalelor, k = cât de lat e față de proporția reală */
  const MP = { everest: [0.20, 2.9], vulcan: [0.30, 3.2], batran: [0.35, 4.5], mauna: [0.42, 7], olimp: [0.42, 7] };
  A.munte = function (ctx, n, x, y, h, o) { const i = A.obImg('munte_' + n); if (!i) return false; if (h < 1) return true; o = o || {}; const q = MP[n][0], H = h / (1 - q), w = H * i.width / i.height * (o.k || 1); ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= Math.max(0, Math.min(1, o.a)); if (o.flip) { ctx.translate(2 * x, 0); ctx.scale(-1, 1); } ctx.imageSmoothingQuality = 'high'; ctx.drawImage(i, x - w / 2, y - h, w, H); ctx.restore(); return true; };

  /* ---------- lumea microscopică: bacterii, viruși, viermișori, globule (r = raza corpului celulei) ---------- */
  const TAU = Math.PI * 2;
  /* imagine care se unduiește: fâșii verticale deplasate; am(u) = amplitudinea de-a lungul ei */
  function und(ctx, i, x, y, w, h, t, am, k, iute) { const n = Math.min(36, Math.max(10, Math.round(w * Math.hypot(ctx.getTransform().a, ctx.getTransform().b) / 5))), dw = w / n, sw = i.width / n; for (let j = 0; j < n; j++) { const u = (j + 0.5) / n; ctx.drawImage(i, j * sw, 0, Math.min(sw + 1, i.width - j * sw), i.height, x + j * dw, y + Math.sin(u * k - t * iute) * am(u) * h, dw * 1.06, h); } }
  /* fel: bacil, bacil2, coci, virus, virus2, vierme, ou, neutro, tromb, rbc (o.rasucit = cât e întors discul) */
  A.micro = function (ctx, fel, x, y, r, t, o) {
    if (!A.REAL) return false; o = o || {}; const s = o.seed || 0; let n = fel; if (fel === 'rbc') { const q = Math.abs(Math.sin(o.rasucit || 0)); n = 'rbc' + Math.min(4, Math.round(Math.asin(Math.min(1, q)) / (Math.PI / 2) * 4)); }
    const i = A.obImg(n); if (!i) return false; const q = i.height / i.width, L = ctx.getTransform(), mare = r * Math.hypot(L.a, L.b) > 7;
    ctx.save(); ctx.translate(x, y); if (o.a !== undefined) ctx.globalAlpha *= Math.max(0, Math.min(1, o.a)); ctx.imageSmoothingQuality = 'high';
    if (fel === 'bacil' || fel === 'bacil2') { const w = r * (fel === 'bacil' ? 4.7 : 4.9), h = w * q, ax = fel === 'bacil' ? 0.72 : 0.755; ctx.rotate((o.rot || 0) + s * 2.1 + Math.sin(t * 0.5 + s * 3) * 0.55); if (mare) und(ctx, i, -w * ax, -h / 2, w, h, t, (u) => 0.16 * Math.max(0, 1 - u / 0.5), 15, 9); else ctx.drawImage(i, -w * ax, -h / 2, w, h); }
    else if (fel === 'vierme') { const w = r * 5, h = w * q; ctx.rotate((o.rot || 0) + Math.sin(s * 5) * 0.5); und(ctx, i, -w / 2, -h / 2, w, h, t + s, (u) => (r * 0.55 / h) * (0.55 + 0.45 * u), 6.5, 2.2); }
    else if (fel === 'neutro') { const w = r * 2.35, a = 0.035; ctx.rotate(Math.sin(t * 0.25 + s) * 0.25); ctx.transform(1 + a * Math.sin(t * 1.3 + s), a * 1.4 * Math.sin(t * 0.9 + s * 2), a * 1.4 * Math.cos(t * 0.7 + s), 1 - a * Math.sin(t * 1.3 + s), 0, 0); ctx.drawImage(i, -w / 2, -w * q / 2, w, w * q); }
    else { const w = r * ({ virus: 2.7, virus2: 2.2, coci: 2.8, ou: 2.6, tromb: 2.6, rbc: 2 }[fel] || 2); ctx.rotate((o.rot || 0) + (fel === 'rbc' ? 0 : s + t * (fel === 'ou' ? 0 : 0.18))); ctx.drawImage(i, -w / 2, -w * q / 2, w, w * q); }
    ctx.restore(); return true;
  };
  /* microbii și globulele albe din toate modulele corpului */
  const F = window.Fig; if (F && A.REAL) {
    const g0 = F.germ, w0 = F.wbc, fel = (c) => { const q = A.hex(c) || [90, 200, 90], m = Math.max(q[0], q[1], q[2]); return m === q[1] && q[1] > q[2] + 30 ? 'bacil' : m === q[0] && q[1] > q[2] ? 'coci' : m === q[2] && q[0] > q[1] ? 'virus' : m === q[0] ? 'virus' : 'bacil2'; };
    F.germ = function (ctx, x, y, r, t, col, face, a) { const k = fel(col), z = k === 'bacil' ? 0.86 : k === 'bacil2' ? 0.9 : 1.05; if (!A.micro(ctx, k, x, y, r * z, t, { a: a, seed: ((x * 0) + (col ? col.charCodeAt(2) : 0)) % 7 })) g0(ctx, x, y, r, t, col, face, a); };
    F.wbc = function (ctx, x, y, r, t) { if (!A.micro(ctx, 'neutro', x, y, r * 1.12, t, {})) w0(ctx, x, y, r, t); };
  }
})();
