/* ============================================================
   OBIECT3 — obiecte modelate 3D și randate (documentar/ob): Art.ob(ctx, nume, x, y, lățime, înălțime, {ax, ay, rot, flip, a})
   (x, y) = punctul de sprijin; ax, ay = unde e el în imagine (0.5, 1 = mijlocul bazei). Dacă lățimea sau înălțimea e 0, se calculează din proporții.
   Întoarce false cât timp imaginea nu e gata (sau cu ?clasic): atunci modulul folosește desenul lui. Sursele: documentar/surse/ob.
   ============================================================ */
(function () {
  const A = window.Art, IMG = {}, Q = {"acadea": [174, 380], "anticorp": [420, 376], "auto_roata": [375, 375], "auto_rosu": [1500, 472], "auto_verde": [1500, 472], "bacil": [420, 149], "bacil2": [420, 170], "balon": [287, 380], "bec": [244, 380], "bec1": [244, 380], "branza": [380, 167], "c_creier": [700, 764], "c_digest": [1000, 1367], "c_ficat": [900, 656], "c_inima": [500, 444], "c_tors": [1000, 1367], "c_vase": [1000, 2472], "cactus": [230, 380], "cana": [359, 380], "ciuperca": [419, 281], "coci": [419, 404], "covrig": [380, 337], "gem": [265, 380], "inghetata": [236, 380], "lamaie": [380, 315], "lapte": [158, 380], "lumanare": [242, 380], "m_dos": [704, 945], "m_palma": [704, 945], "mar": [359, 380], "minge": [378, 380], "morcov": [380, 114], "neutro": [420, 411], "ou": [420, 231], "oua": [380, 245], "pepene": [380, 170], "piatra1": [420, 174], "piatra2": [420, 247], "piatra3": [420, 175], "pizza": [276, 380], "rbc0": [420, 416], "rbc1": [420, 399], "rbc2": [420, 337], "rbc3": [420, 242], "rbc4": [420, 124], "rosie": [380, 299], "saguaro": [454, 799], "sat": [300, 90], "suc": [208, 380], "tromb": [420, 386], "vierme": [420, 20], "virus": [415, 420], "virus2": [418, 420]}; let tm = 0; if (!A) return;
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
