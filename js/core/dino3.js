/* ============================================================
   DINO3 — dinozauri sculptați 3D și randați (cadre în documentar/dz), puși în locul celor desenați
   Folosește aceleași apeluri ca înainte: Dino.draw / Dino.extent. Dacă imaginile lipsesc, rămâne desenul vechi.
   o.sosire = secunde de la alegere: animalul intră în scenă mergând, apoi stă, respiră și se uită în jur.
   Triceratops: scanare 3D Smithsonian (CC0), exemplar de 6,4 m, mărit de 1,2 ori la un adult mare (~7,7 m).
   Cadrele privesc spre dreapta. m = metri pe lățimea cadrului, sx/sy = punctul de pe sol sub șold (fracții din cadru).
   ============================================================ */
(function () {
  if (!window.Dino || /[?&]clasic\b/.test(location.search)) return;
  const D3 = {
    trex: { f: 'rex', w: 1120, h: 470, m: 13.4, n: 20, pas: 1.55 / 0.6, T: 1.7, hip: [0, 0], c: [-0.6, 2.35], az: 74, ext: [-7, 5.5] },
    triceratops: { f: 'tri', w: 1000, h: 440, m: 8.64, n: 24, pas: 0.96 / 0.68, T: 1.6, hip: [-1.22, 0], c: [-0.36, 1.5], az: 72, ext: [-2.94, 4.76] },
    brachiosaurus: { f: 'bra', w: 860, h: 656, m: 19.5, n: 28, pas: 1.55 / 0.7, T: 2.6, hip: [-3, 0], c: [-1.3, 6.2], az: 74, ext: [-7, 10.2] }
  };
  const COL = 4, IMG = {}, old = { draw: Dino.draw, extent: Dino.extent };
  let ult = [];
  function foaie(f) {                                       // păstrăm în memorie doar ultimele două animale
    const r = IMG[f] || (IMG[f] = {});
    if (!r.cer) {
      r.cer = 1;
      for (const k of ['mers', 'loc']) { const i = new Image(); i.decoding = 'async'; i.onload = () => { (i.decode ? i.decode() : Promise.resolve()).catch(() => { }).then(() => { r[k] = i; }); }; i.onerror = () => { r.nu = 1; }; i.src = 'documentar/dz/' + f + '_' + k + '.webp'; }
    }
    if (ult[0] !== f) { ult = [f].concat(ult.filter((x) => x !== f)); ult.splice(2).forEach((x) => { delete IMG[x]; }); }
    return r;
  }
  function cadru(ctx, d, img, i, a) { if (a <= 0) return; ctx.globalAlpha *= a; ctx.drawImage(img, (i % COL) * d.w, Math.floor(i / COL) * d.h, d.w, d.h, 0, 0, 1, 1); ctx.globalAlpha /= a; }
  /* desenează și întoarce true dacă s-a ocupat de animal */
  function pune(ctx, id, x, gy, ppm, t, o) {
    const d = D3[id], r = foaie(d.f); if (r.nu) return false; if (!r.mers || !r.loc) return true;
    const DUR = 2 * d.T, s = o.sosire === undefined ? 1e9 : o.sosire, mers = s < DUR, F = o.face || 1;
    const L = d.m * ppm, Hh = L * d.h / d.w, ca = Math.sin(d.az * Math.PI / 180);
    const drum = mers ? (DUR - s) / d.T * d.pas * ppm * ca : 0;             // exact cât calcă: talpa nu alunecă
    ctx.save(); ctx.translate(x - F * drum, gy); ctx.scale(F, 1); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    ctx.translate(-(0.5 * L + (d.hip[0] - d.c[0]) * ca * ppm), -(0.5 * Hh + d.c[1] * ppm)); ctx.scale(L, Hh); ctx.imageSmoothingQuality = 'high';
    const pl = ((t / 4.2) % 1) * 16, a = Math.floor(pl), b = pl - a, e = b * b * (3 - 2 * b);
    if (mers) cadru(ctx, d, r.mers, Math.floor((s / d.T % 1) * d.n) % d.n, 1);
    else { cadru(ctx, d, r.loc, a % 16, 1); cadru(ctx, d, r.loc, (a + 1) % 16, e); const q = 1 - (s - DUR) / 0.45; if (q > 0) cadru(ctx, d, r.mers, 0, q); }
    ctx.restore(); return true;
  }
  Dino.draw = function (ctx, id, x, gy, ppm, t, o) { if (D3[id] && pune(ctx, id, x, gy, ppm, t, o || {})) return; old.draw(ctx, id, x, gy, ppm, t, o); };
  Dino.extent = function (id) { const d = D3[id]; return d && !(IMG[d.f] || {}).nu ? [d.ext[0], d.ext[1]] : old.extent(id); };
  Dino.sculptat = (id) => !!D3[id] && !(IMG[D3[id].f] || {}).nu;
})();
