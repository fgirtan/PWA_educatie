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
    brachiosaurus: { f: 'bra', w: 860, h: 656, m: 19.5, n: 28, pas: 1.55 / 0.7, T: 2.6, hip: [-3, 0], c: [-1.3, 6.2], az: 74, ext: [-7, 10.2] },
    /*GEN*/
    albadraco: {f: "alba", "w": 784, "h": 864, "m": 2.2618, "n": 20, "pas": 0.4666, "px": 0.1936, "py": 0.9122, "ext": [-0.295, 1.812], "sus": 2.2, "T": 1.2},
    allosaurus: {f: "allo", "w": 1000, "h": 440, "m": 9.7153, "n": 18, "pas": 1.8624, "px": 0.5776, "py": 0.8968, "ext": [-5.474, 3.985], "sus": 3.68, "T": 1.61},
    ankylosaurus: {f: "anky", "w": 1000, "h": 372, "m": 6.9725, "n": 20, "pas": 0.8383, "px": 0.4386, "py": 0.7306, "ext": [-2.92, 3.97], "sus": 1.67, "T": 1.26},
    balaur: {f: "balaur", "w": 1000, "h": 500, "m": 2.3357, "n": 18, "pas": 0.4646, "px": 0.595, "py": 0.9027, "ext": [-1.329, 0.911], "sus": 1.01, "T": 1.1},
    bambiraptor: {f: "bambi", "w": 1000, "h": 488, "m": 1.1624, "n": 18, "pas": 0.2253, "px": 0.612, "py": 0.9037, "ext": [-0.684, 0.434], "sus": 0.49, "T": 0.94},
    carnotaurus: {f: "carno", "w": 1000, "h": 460, "m": 8.0952, "n": 18, "pas": 1.6918, "px": 0.5904, "py": 0.8988, "ext": [-4.662, 3.206], "sus": 3.18, "T": 1.53},
    dilophosaurus: {f: "dilo", "w": 1000, "h": 468, "m": 7.1291, "n": 18, "pas": 1.3241, "px": 0.5871, "py": 0.9037, "ext": [-4.086, 2.855], "sus": 2.9, "T": 1.49},
    elopteryx: {f: "elop", "w": 1000, "h": 484, "m": 1.1822, "n": 18, "pas": 0.2277, "px": 0.6079, "py": 0.9034, "ext": [-0.691, 0.447], "sus": 0.5, "T": 0.94},
    hatzegopteryx: {f: "hatz", "w": 868, "h": 868, "m": 5.1776, "n": 20, "pas": 1.0009, "px": 0.1794, "py": 0.909, "ext": [-0.636, 4.245], "sus": 4.54, "T": 1.72},
    iguanodon_ro: {f: "iguan", "w": 1000, "h": 444, "m": 6.1916, "n": 20, "pas": 0.9415, "px": 0.5508, "py": 0.8762, "ext": [-3.287, 2.69], "sus": 2.29, "T": 1.38},
    ichthyosaurus: {f: "ihtio", "w": 1000, "h": 420, "m": 2.8477, "n": 20, "fel": "inot", "px": 0.5156, "py": 0.5036, "ext": [-1.484, 1.484], "sus": 1.34, "T": 2.4},
    magyarosaurus: {f: "magy", "w": 1000, "h": 556, "m": 6.2862, "n": 20, "pas": 0.7273, "px": 0.4187, "py": 0.9113, "ext": [-2.508, 3.621], "sus": 3.11, "T": 1.52},
    megalodon: {f: "mega", "w": 1000, "h": 508, "m": 13.8441, "n": 22, "fel": "inot", "px": 0.5167, "py": 0.5552, "ext": [-7.478, 7.478], "sus": 7.44, "T": 2.4},
    mosasaurus: {f: "mosa", "w": 1000, "h": 292, "m": 12.7594, "n": 22, "fel": "inot", "px": 0.5152, "py": 0.4399, "ext": [-6.689, 6.689], "sus": 4.1, "T": 2.4},
    oviraptor: {f: "ovi", "w": 1000, "h": 624, "m": 1.984, "n": 18, "pas": 0.3957, "px": 0.5921, "py": 0.913, "ext": [-1.121, 0.773], "sus": 1.09, "T": 1.12},
    paludititan: {f: "palud", "w": 1000, "h": 480, "m": 7.4799, "n": 20, "pas": 0.8312, "px": 0.4022, "py": 0.9011, "ext": [-2.866, 4.446], "sus": 3.15, "T": 1.53},
    plesiosaurus: {f: "plesio", "w": 1000, "h": 420, "m": 3.079, "n": 24, "fel": "inot", "px": 0.5014, "py": 0.3765, "ext": [-1.717, 1.717], "sus": 1.13, "T": 2.4},
    pteranodon: {f: "ptera", "w": 1000, "h": 768, "m": 4.0896, "n": 20, "fel": "zbor", "px": 0.6519, "py": 0.6382, "ext": [-1.647, 1.647], "sus": 2.31, "T": 1.5},
    spinosaurus: {f: "spino", "w": 1000, "h": 388, "m": 14.7194, "n": 18, "pas": 1.8482, "px": 0.5508, "py": 0.8926, "ext": [-7.931, 6.488], "sus": 4.83, "T": 1.76},
    stegosaurus: {f: "stego", "w": 1000, "h": 552, "m": 8.1376, "n": 20, "pas": 1.1189, "px": 0.4497, "py": 0.8848, "ext": [-3.469, 4.414], "sus": 3.74, "T": 1.61},
    struthiosaurus: {f: "struthio", "w": 1000, "h": 384, "m": 2.9592, "n": 20, "pas": 0.3772, "px": 0.4212, "py": 0.7345, "ext": [-1.185, 1.734], "sus": 0.75, "T": 1.03},
    telmatosaurus: {f: "telma", "w": 1000, "h": 444, "m": 4.8834, "n": 20, "pas": 0.7464, "px": 0.5537, "py": 0.8756, "ext": [-2.606, 2.106], "sus": 1.81, "T": 1.29},
    transylvanosaurus: {f: "transy", "w": 1000, "h": 472, "m": 2.138, "n": 18, "pas": 0.4005, "px": 0.5469, "py": 0.8859, "ext": [-1.122, 0.934], "sus": 0.85, "T": 1.06},
    velociraptor: {f: "velo", "w": 1000, "h": 484, "m": 2.3161, "n": 18, "pas": 0.446, "px": 0.6079, "py": 0.9034, "ext": [-1.353, 0.875], "sus": 0.97, "T": 1.09},
    zalmoxes: {f: "zalm", "w": 1000, "h": 476, "m": 2.6724, "n": 18, "pas": 0.5007, "px": 0.5469, "py": 0.8876, "ext": [-1.403, 1.168], "sus": 1.08, "T": 1.12}
    /*FIN*/
  };
  const COL = 4, IMG = {}, old = { draw: Dino.draw, extent: Dino.extent };
  let ult = [];
  function foaie(f, fel) {                                       // păstrăm în memorie doar ultimele două animale
    const r = IMG[f] || (IMG[f] = {});
    if (!r.cer) {
      r.cer = 1;
      for (const k of fel ? ['mers'] : ['mers', 'loc']) { const i = new Image(); i.decoding = 'async'; i.onload = () => { (i.decode ? i.decode() : Promise.resolve()).catch(() => { }).then(() => { r[k] = i; }); }; i.onerror = () => { r.nu = 1; }; i.src = 'documentar/dz/' + f + '_' + k + '.webp'; }
    }
    if (ult[0] !== f) { ult = [f].concat(ult.filter((x) => x !== f)); ult.splice(2).forEach((x) => { delete IMG[x]; }); }
    return r;
  }
  function cadru(ctx, d, img, i, a) { if (a <= 0) return; ctx.globalAlpha *= a; ctx.drawImage(img, (i % COL) * d.w, Math.floor(i / COL) * d.h, d.w, d.h, 0, 0, 1, 1); ctx.globalAlpha /= a; }
  /* desenează și întoarce true dacă s-a ocupat de animal */
  function pune(ctx, id, x, gy, ppm, t, o) {
    const d = D3[id], r = foaie(d.f, d.fel); if (r.nu) return false; if (!r.mers || !(r.loc || d.fel)) return true;
    const DUR = 2 * d.T, s = o.sosire === undefined ? 1e9 : o.sosire, mers = s < DUR, F = o.face || 1;
    const L = d.m * ppm, Hh = L * d.h / d.w, ca = d.px ? 1 : Math.sin(d.az * Math.PI / 180);
    if (d.fel) {                                            // înoată sau zboară: un singur ciclu, trecere lină între cadre
      const z = (t / d.T % 1) * d.n, i = Math.floor(z), vin = s < 3.2 ? Math.pow(1 - s / 3.2, 2) * L * 1.5 : 0;
      ctx.save(); ctx.translate(x - F * vin, gy); ctx.scale(F, 1); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
      ctx.translate(-d.px * L, -d.py * Hh); ctx.scale(L, Hh); ctx.imageSmoothingQuality = 'high'; cadru(ctx, d, r.mers, i % d.n, 1); ctx.restore(); return true;
    }
    const NI = d.px ? 10 : 16;
    const drum = mers ? (DUR - s) / d.T * d.pas * ppm * ca : 0;             // exact cât calcă: talpa nu alunecă
    ctx.save(); ctx.translate(x - F * drum, gy); ctx.scale(F, 1); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    if (d.px) ctx.translate(-d.px * L, -d.py * Hh); else ctx.translate(-(0.5 * L + (d.hip[0] - d.c[0]) * ca * ppm), -(0.5 * Hh + d.c[1] * ppm)); ctx.scale(L, Hh); ctx.imageSmoothingQuality = 'high';
    const pl = ((t / 4.2) % 1) * (d.px ? 10 : 16), a = Math.floor(pl), b = pl - a, e = b * b * (3 - 2 * b);
    if (mers) cadru(ctx, d, r.mers, Math.floor((s / d.T % 1) * d.n) % d.n, 1);
    else { cadru(ctx, d, r.loc, a % NI, 1); cadru(ctx, d, r.loc, (a + 1) % NI, e); const q = 1 - (s - DUR) / 0.45; if (q > 0) cadru(ctx, d, r.mers, 0, q); }
    ctx.restore(); return true;
  }
  Dino.draw = function (ctx, id, x, gy, ppm, t, o) { if (D3[id] && pune(ctx, id, x, gy, ppm, t, o || {})) return; old.draw(ctx, id, x, gy, ppm, t, o); };
  Dino.extent = function (id) { const d = D3[id]; return d && !(IMG[d.f] || {}).nu ? [d.ext[0], d.ext[1]] : old.extent(id); };
  Dino.fel3 = (id) => D3[id] && D3[id].fel;
  Dino.sculptat = (id) => !!D3[id] && !(IMG[D3[id].f] || {}).nu;
})();
