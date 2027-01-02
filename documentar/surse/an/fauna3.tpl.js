/* ============================================================
   FAUNA3 — animalele de azi și cele preistorice, sculptate 3D și randate (cadre în documentar/an)
   Înlocuiește desenele din Fauna / Creatures fără să schimbe apelurile: aceleași nume, opțiuni, mărimi și poziții.
   Dacă o imagine lipsește (sau cu ?clasic), rămâne desenul vechi. Sursele: documentar/surse/an.
   ============================================================ */
(function () {
  if (!window.Fauna || !window.Creatures || /[?&]clasic\b/.test(location.search)) return;
  /* foaie: [lățime cadru, înălțime cadru, cadre, durata buclei, sol x, sol y] (ultimele două: fracții din cadru) */
  const Q = /*Q*/;
  /* nume[:variantă]: [foaie pe loc, foaie în mers, locul desenului vechi x0, y0, x1, y1 (unități), 1 = stă pe sol] */
  const T = { F: /*F*/, C: /*C*/ };
  /* locurile care luminează în adânc: fracții din cadru și raza */
  const LUM = { viper: [[0.79, 0.07, 0.09]], angler: [[0.86, 0.1, 0.16]] }, TOT = { jellyfish: 1, squid: 0.5 };
  const IMG = {}, old = { F: {}, C: {} }; let nr = 0;
  function foaie(f) {
    const r = IMG[f] || (IMG[f] = {}); r.ult = performance.now();
    if (!r.cer) {
      r.cer = 1; const i = new Image(); i.decoding = 'async';
      i.onload = () => { (i.decode ? i.decode() : Promise.resolve()).catch(() => { }).then(() => { r.img = i; nr++; curata(); }); }; i.onerror = () => { r.nu = 1; };
      i.src = 'documentar/an/' + f + '.webp';
    }
    return r;
  }
  /* ținem în memorie cel mult 18 animale; cele nefolosite de 20 s ies primele */
  function curata() { if (nr <= 18) return; const acum = performance.now(); Object.keys(IMG).filter((k) => IMG[k].img && acum - IMG[k].ult > 20000).sort((a, b) => IMG[a].ult - IMG[b].ult).slice(0, nr - 18).forEach((k) => { delete IMG[k]; nr--; }); }
  function cheie(g, n, o) {
    const t = T[g];
    if (n === 'tadpole') return n + ':' + (o.st || 1);
    if (n === 'turtle' && o.land) return 'turtle:land';
    if (n === 'frog' && /^#(e4|e8|f0|d9)/i.test(o.color || '')) return 'frog:rosu';
    if (o.v && t[n + ':' + o.v]) return n + ':' + o.v;
    return n;
  }
  /* alege foaia: pe loc sau în mers; dacă mersul nu e încă încărcat, rămâne cea de pe loc */
  function alege(d, o) {
    const m = d[1] && o.speed !== undefined && o.speed > 0.12 && o.moving !== false;
    if (m) { const r = foaie(d[1]); if (r.img) return [d[1], r, 1]; }
    const r = foaie(d[0]); return [d[0], r, 0];
  }
  function cadru(c, im, q, i, a, x, y, w, h) { if (a <= 0.01) return; const g = c.globalAlpha; c.globalAlpha = g * a; c.drawImage(im, (i % 4) * q[0], Math.floor(i / 4) * q[1], q[0], q[1], x, y, w, h); c.globalAlpha = g; }
  /* desenează foaia cu colțul (x, y), lățime w, în momentul t */
  function pune(c, f, r, t, o, x, y, w, mers) {
    const q = Q[f], h = w * q[1] / q[0], n = q[2], T0 = q[3];
    let p = mers && o.ph !== undefined ? o.ph / (Math.PI * 2) : t / T0; p = ((p % 1) + 1) % 1 * n;
    const a = Math.floor(p) % n, b = p - Math.floor(p); c.imageSmoothingQuality = 'high';
    if (o.lightsOnly) {
      c.save(); c.globalCompositeOperation = 'lighter';
      if (TOT[f]) cadru(c, r.img, q, a, TOT[f] * (0.65 + 0.35 * Math.sin(t * 2.2)), x, y, w, h);
      for (const l of LUM[f] || []) { const X = x + l[0] * w, Y = y + l[1] * h, R = l[2] * w * (1 + 0.12 * Math.sin(t * 3)), g = c.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(210,255,255,0.95)'); g.addColorStop(0.3, 'rgba(90,220,235,0.5)'); g.addColorStop(1, 'rgba(40,160,220,0)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill(); }
      c.restore(); return;
    }
    cadru(c, r.img, q, a, 1, x, y, w, h); cadru(c, r.img, q, (a + 1) % n, b * b * (3 - 2 * b), x, y, w, h);
  }
  /* mărimea sprite-ului (unități) în locul desenului vechi: aceeași suprafață, fără să-l depășească vizibil */
  function loc(d, f) {
    const q = Q[f], W = d[4] - d[2], H = d[5] - d[3], ar = q[1] / q[0], w0 = Math.min(W, H / ar), w = Math.min(Math.sqrt(W * H / ar), w0 * 1.22), h = w * ar;
    return d[6] ? [-w * q[4], d[5] - h * q[5], w] : [(d[2] + d[4]) / 2 - w / 2, (d[3] + d[5]) / 2 - h / 2, w];
  }
  for (const g of ['F', 'C']) {
    const API = g === 'F' ? window.Fauna : window.Creatures, nume = {};
    for (const k in T[g]) nume[k.split(':')[0]] = 1;
    for (const n in nume) {
      const v = API[n]; if (!v) continue; old[g][n] = v;
      API[n] = function (c, x, y, size, t, o) {
        o = o || {}; const d = T[g][cheie(g, n, o)]; if (!d) return v(c, x, y, size, t, o);
        const A = alege(d, o), r = A[1]; if (r.nu) return v(c, x, y, size, t, o); if (!r.img) return;
        const s = size / 100; let f = o.face !== undefined ? o.face : o.flip ? -1 : 1; if (Math.abs(f) < 0.06) f = f < 0 ? -0.06 : 0.06;
        const L = loc(d, A[0]);
        c.save(); c.translate(x, y); c.scale(s * f, s); if (o.rot) c.rotate(o.rot); if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
        pune(c, A[0], r, (t || 0) + (o.seed || 0) * 1.37, o, L[0], L[1], L[2], A[2]); c.restore();
      };
    }
  }
  /* înălțime dată în pixeli, cu picioarele pe y (fit.js) */
  const H0 = window.CreatureH, W0 = window.CreatureW;
  const des = (n, o) => { o = o || {}; const g = window.Fauna[n] && T.F[cheie('F', n, o)] ? 'F' : 'C', d = T[g][cheie(g, n, o)]; return d && !(IMG[d[0]] || {}).nu ? d : null; };
  if (H0) {
    window.CreatureH = function (n, c, x, y, h, t, o) {
      o = o || {}; const d = des(n, o); if (!d) return H0(n, c, x, y, h, t, o);
      const A = alege(d, o), q = Q[A[0]], hh = h * 1.04, w = hh * q[0] / q[1]; if (!A[1].img) return { w: w, h: h };
      c.save(); c.translate(x, y); c.scale(o.face === undefined ? 1 : o.face || 0.06, 1); if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
      pune(c, A[0], A[1], (t || 0) + (o.seed || 0) * 1.37, o, -w / 2, -hh * (d[6] ? q[5] : 1), w, A[2]); c.restore(); return { w: w, h: h };
    };
    window.CreatureW = function (n, h, o) { const d = des(n, o); if (!d) return W0(n, h, o); const q = Q[d[0]]; return h * 1.04 * q[0] / q[1]; };
  }
  /* dinozaurii mici, din scenele cu mai multe animale: nume: [foaie, lățime, înălțime, mijloc x, talpa y, înălțimea animalului, zboară] */
  const DM = {"sauropod": ["bra", 420, 308, 208.6, 304.5, 301.1, 0], "trike": ["tri", 420, 155, 215.9, 149.3, 147.9, 0], "stego": ["stego", 420, 206, 209.8, 200.4, 199.5, 0], "trex": ["rex", 420, 166, 210.0, 163.4, 163.4, 0], "ptero": ["ptera", 420, 324, 210.0, 323.5, 323.5, 1], "raptor": ["velo", 420, 184, 210.2, 181.9, 180.2, 0], "trex:allo": ["allo", 420, 165, 209.6, 162.2, 160.9, 0], "dolphin:ichthyo": ["ihtio", 420, 165, 223.5, 164.7, 164.7, 1], "plesio": ["plesio", 420, 166, 210.4, 166.5, 166.5, 1]}, DI = {};
  const chei = (n, o) => o && o.v ? n + ':' + o.v : n, dino = (n) => { const d = DM[n]; if (!d || !(window.Art && Art.REAL)) return null; const r = DI[n] || (DI[n] = {}); if (!r.cer) { r.cer = 1; const i = new Image(); i.onload = () => { r.img = i; }; i.onerror = () => { r.nu = 1; }; i.src = 'documentar/dz/mini_' + d[0] + '.webp'; } return r.nu ? null : r; };
  if (window.CreatureH) {
    const H1 = window.CreatureH, W1 = window.CreatureW;
    window.CreatureH = function (n, c, x, y, h, t, o) {
      const z = chei(n, o), r = dino(z); if (!r) return H1(n, c, x, y, h, t, o); o = o || {}; const d = DM[z], k = h / d[5]; if (!r.img) return { w: d[1] * k, h: h };
      const cad = (i, a) => { if (a <= 0) return; const q = c.globalAlpha; c.globalAlpha = q * a; c.drawImage(r.img, (i % 4) * d[1], Math.floor(i / 4) * d[2], d[1], d[2], -d[3] * k, -d[4] * k, d[1] * k, d[2] * k); c.globalAlpha = q; };
      c.save(); c.translate(x, y); c.scale(o.face || 1, 1); if (o.alpha !== undefined) c.globalAlpha *= o.alpha; c.imageSmoothingQuality = 'high';
      if (d[6] || o.walk) cad(Math.floor((((t || 0) * (d[6] ? 0.7 : 0.55) + (o.seed || 0) * 0.37) % 1 + 1) % 1 * 10), 1); else { c.scale(1, 1 + 0.006 * Math.sin((t || 0) * 1.6 + (o.seed || 0))); cad(10, 1); }
      c.restore(); return { w: d[1] * k, h: h };
    };
    window.CreatureW = function (n, h, o) { const z = chei(n, o), r = dino(z); return r ? DM[z][1] * h / DM[z][5] : W1(n, h, o); };
  }
  /* aceleași foi și pentru desenul direct: Creatures.trex(ctx, x, y, mărime, t, o) — mărime ≈ lungimea animalului */
  if (window.Creatures) for (const n of ['sauropod', 'trike', 'stego', 'trex', 'ptero', 'dolphin', 'plesio']) {
    const v0 = window.Creatures[n]; if (!v0) continue;
    window.Creatures[n] = function (c, x, y, size, t, o) {
      const z = chei(n, o), r = dino(z); if (!r) return v0(c, x, y, size, t, o); if (!r.img) return; o = o || {};
      const d = DM[z], k = size * 1.1 / d[1], us = !d[6], i = us ? (o.moving ? Math.floor(((o.ph || 0) * 0.11 % 1 + 1) % 1 * 10) : 10) : Math.floor((((t || 0) * 0.55 + (o.seed || 0) * 0.37) % 1 + 1) % 1 * 10);
      let f = o.face === undefined ? 1 : o.face; if (Math.abs(f) < 0.08) f = f < 0 ? -0.08 : 0.08;
      c.save(); c.translate(x, y); c.scale(f, 1); if (o.alpha !== undefined) c.globalAlpha *= o.alpha; c.imageSmoothingQuality = 'high';
      c.drawImage(r.img, (i % 4) * d[1], Math.floor(i / 4) * d[2], d[1], d[2], -d[3] * k, us ? -d[4] * k : -d[2] * k / 2, d[1] * k, d[2] * k); c.restore();
    };
  }
  window.Fauna3 = { T: T, Q: Q, foaie: foaie, old: old };
})();
