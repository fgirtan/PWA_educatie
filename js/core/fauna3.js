/* ============================================================
   FAUNA3 — animalele de azi și cele preistorice, sculptate 3D și randate (cadre în documentar/an)
   Înlocuiește desenele din Fauna / Creatures fără să schimbe apelurile: aceleași nume, opțiuni, mărimi și poziții.
   Dacă o imagine lipsește (sau cu ?clasic), rămâne desenul vechi. Sursele: documentar/surse/an.
   ============================================================ */
(function () {
  if (!window.Fauna || !window.Creatures || /[?&]clasic\b/.test(location.search)) return;
  /* foaie: [lățime cadru, înălțime cadru, cadre, durata buclei, sol x, sol y] (ultimele două: fracții din cadru) */
  const Q = { "bear": [360, 264, 12, 6.4, 0.496, 0.926], "panda": [360, 264, 12, 6.4, 0.496, 0.926], "polar": [360, 264, 12, 6.4, 0.496, 0.926], "fox": [360, 244, 12, 6.0, 0.498, 0.928], "arctic": [360, 246, 12, 6.0, 0.498, 0.926], "deer": [360, 526, 12, 6.0, 0.498, 0.959], "deer_w": [360, 512, 12, 1.3, 0.491, 0.957], "zebra": [360, 310, 12, 6.0, 0.5, 0.954], "horse": [360, 328, 12, 6.0, 0.493, 0.955], "horse_w": [360, 316, 12, 1.5, 0.505, 0.951], "camel": [360, 286, 12, 6.0, 0.492, 0.947], "llama": [360, 410, 12, 4.0, 0.435, 0.946], "bison": [360, 224, 12, 4.0, 0.497, 0.919], "lion": [360, 246, 12, 8.0, 0.52, 0.907], "jaguar": [360, 176, 12, 4.0, 0.58, 0.915], "tiger": [360, 178, 12, 4.0, 0.58, 0.912], "cat": [360, 268, 12, 6.0, 0.499, 0.933], "rhino": [360, 184, 12, 4.0, 0.475, 0.919], "elephant": [360, 272, 12, 7.2, 0.487, 0.946], "elephant_w": [360, 256, 12, 2.3, 0.513, 0.941], "mammoth": [360, 288, 12, 4.0, 0.441, 0.923], "giraffe": [360, 440, 12, 6.0, 0.521, 0.964], "giraffe_w": [360, 428, 12, 1.65, 0.505, 0.962], "rat": [360, 234, 12, 4.8, 0.51, 0.91], "rat_w": [360, 148, 12, 0.96, 0.676, 0.879], "kangaroo": [360, 336, 12, 4.0, 0.662, 0.953], "koala": [360, 446, 12, 4.0, 0.49, 0.962], "squirrel": [360, 456, 12, 2.6, 0.633, 0.952], "monkey": [360, 538, 12, 3.0, 0.594, 0.979], "ape": [360, 430, 12, 4.0, 0.495, 0.94], "owl": [360, 440, 12, 6.0, 0.526, 0.945], "parrot": [360, 324, 12, 4, 0.5, 0.931], "eagle": [360, 204, 12, 1.6, 0.481, 0.838], "pigeon": [360, 358, 12, 4, 0.499, 0.948], "penguin": [360, 488, 12, 6.0, 0.485, 0.954], "penguinpui": [360, 486, 12, 6.0, 0.485, 0.949], "seal": [360, 122, 12, 5.0, 0.541, 0.867], "crocodile": [360, 88, 12, 6.0, 0.494, 0.815], "lizard": [360, 86, 12, 4.0, 0.628, 0.73], "frog": [360, 236, 12, 6.0, 0.497, 0.906], "frogrosu": [360, 236, 12, 6.0, 0.497, 0.906], "snake": [360, 88, 12, 5.0, 0.427, 0.783], "rattle": [360, 268, 12, 5.0, 0.563, 0.888], "scorp": [360, 242, 12, 3.0, 0.484, 0.767], "reef-fish": [360, 314, 12, 1.35, 0.5, 0.959], "tuna": [360, 170, 12, 1.4, 0.54, 0.943], "viper": [360, 156, 12, 2.4, 0.538, 0.911], "snailfish": [360, 104, 12, 2.6, 0.525, 0.882], "clownfish": [360, 220, 12, 1.15, 0.502, 0.94], "reef-shark": [360, 142, 12, 1.4, 0.493, 0.884], "dolphin": [360, 164, 12, 1.2, 0.508, 0.908], "whale": [360, 140, 12, 5.0, 0.53, 0.889], "spermwhale": [360, 112, 12, 5.0, 0.519, 0.874], "sea-turtle": [360, 210, 12, 2.8, 0.527, 0.903], "tortoise": [360, 186, 12, 5.0, 0.456, 0.891], "jellyfish": [360, 670, 12, 2.2, 0.495, 0.966], "squid": [360, 98, 12, 2.4, 0.574, 0.758], "octopus": [360, 198, 12, 5.6, 0.504, 0.913], "dumbo": [360, 268, 12, 3.0, 0.503, 0.879], "angler": [360, 272, 12, 2.4, 0.492, 0.969], "cucumber": [360, 108, 12, 5.0, 0.485, 0.859], "cleaner-shrimp": [360, 440, 12, 5.6, 0.508, 0.957], "chrysalis": [360, 264, 12, 4.0, 0.5, 0.961], "butterfly": [360, 374, 12, 7.0, 0.472, 0.943], "tad1": [360, 118, 12, 1.2, 0.672, 0.881], "tad2": [360, 148, 12, 1.3, 0.652, 0.838], "tad3": [360, 194, 12, 1.6, 0.511, 0.847], "chick": [360, 436, 12, 2.0, 0.501, 0.942], "chicken": [360, 442, 12, 5.6, 0.499, 0.948], "honeybee": [360, 258, 12, 1.2, 0.468, 0.939], "omida": [360, 120, 12, 4.0, 0.516, 0.721], "oua": [360, 132, 12, 4.0, 0.516, 0.626], "nest": [360, 228, 12, 4, 0.477, 0.596], "hatch": [360, 212, 12, 2.0, 0.477, 0.795], "anemone": [360, 244, 12, 4.0, 0.495, 0.89], "lilypad": [360, 122, 12, 4, 0.501, 0.608], "trilobite": [360, 152, 12, 4.0, 0.479, 0.572], "anomalo": [360, 186, 12, 2.6, 0.493, 0.826], "ortho": [360, 70, 12, 4.0, 0.579, 0.799], "jawless": [360, 148, 12, 2.0, 0.596, 0.884], "placoderm": [360, 136, 12, 2.6, 0.538, 0.914], "eurypterid": [360, 126, 12, 4.0, 0.53, 0.508], "ammonite": [360, 344, 12, 4.0, 0.544, 0.969], "tetrapod": [360, 86, 12, 4.0, 0.566, 0.817], "dimetro": [360, 192, 12, 4.0, 0.555, 0.917], "saber": [360, 218, 12, 4.0, 0.474, 0.922], "dragonfly": [360, 196, 12, 0.5, 0.495, 0.726], "archae": [360, 196, 12, 3.0, 0.665, 0.921], "bat": [360, 254, 12, 0.72, 0.475, 0.87] };
  /* nume[:variantă]: [foaie pe loc, foaie în mers, locul desenului vechi x0, y0, x1, y1 (unități), 1 = stă pe sol] */
  const T = { F: { "bear": ["bear", 0, -52, -84, 66, 0, 1], "bear:panda": ["panda", 0, -52, -84, 66, 0, 1], "bear:polar": ["polar", 0, -52, -84, 66, 0, 1], "fox": ["fox", 0, -75, -77, 54, 0, 1], "fox:arctic": ["arctic", 0, -75, -77, 54, 0, 1], "deer": ["deer", "deer_w", -42, -143, 61, 0, 1], "zebra": ["zebra", 0, -55, -120, 50, 0, 1], "horse": ["horse", "horse_w", -55, -120, 50, 0, 1], "camel": ["camel", 0, -47, -124, 60, 0, 1], "llama": ["llama", 0, -43, -118, 39, 0, 1], "bison": ["bison", 0, -56, -81, 69, 0, 1], "bigcat:lion": ["lion", 0, -66, -84, 68, 0, 1], "bigcat:jaguar": ["jaguar", 0, -66, -75, 58, 0, 1], "bigcat:tiger": ["tiger", 0, -66, -75, 58, 0, 1], "cat": ["cat", 0, -66, -75, 58, 0, 1], "cat:house": ["cat", 0, -55, -78, 59, 0, 1], "rhino": ["rhino", 0, -57, -74, 85, 0, 1], "elephant": ["elephant", "elephant_w", -55, -91, 77, 0, 1], "elephant:mammoth": ["mammoth", 0, -55, -98, 79, 0, 1], "giraffe": ["giraffe", "giraffe_w", -38, -149, 56, 0, 1], "mouse": ["rat", "rat_w", -80, -61, 56, 1, 1], "kangaroo": ["kangaroo", 0, -91, -129, 41, 1, 1], "koala": ["koala", 0, -42, -119, 68, 0, 1], "squirrel": ["squirrel", 0, -47, -93, 33, 2, 1], "monkey": ["monkey", 0, -42, -90, 37, 0, 1], "ape": ["ape", 0, -42, -90, 37, 0, 1], "owl": ["owl", 0, -31, -94, 31, 1, 1], "parrot": ["parrot", 0, -26, -100, 37, 30, 1], "eagle": ["eagle", 0, -59, -53, 57, 21, 0], "bird": ["pigeon", 0, -49, -37, 50, 17, 0], "bird:eagle": ["eagle", 0, -59, -53, 57, 21, 0], "bird:owl": ["owl", 0, -31, -54, 31, 0, 1], "penguin": ["penguin", 0, -31, -94, 33, 0, 1], "penguin:chick": ["penguinpui", 0, -31, -94, 33, 0, 1], "seal": ["seal", 0, -67, -54, 55, 1, 1], "croc": ["crocodile", 0, -90, -33, 84, 1, 1], "lizard": ["lizard", 0, -64, -30, 49, 2, 1], "frog": ["frog", 0, -50, -58, 50, 1, 1], "frog:rosu": ["frogrosu", 0, -50, -58, 50, 1, 1], "snake": ["snake", 0, -61, -56, 68, 0, 1], "snake:green": ["snake", 0, -61, -56, 68, 0, 1], "snake:rattle": ["rattle", 0, -64, -56, 68, -1, 1], "scorp": ["scorp", 0, -53, -63, 60, 2, 1], "fish": ["reef-fish", 0, -52, -34, 40, 21, 0], "fish:tuna": ["tuna", 0, -59, -30, 50, 21, 0], "fish:viper": ["viper", 0, -54, -15, 46, 16, 0], "fish:snail": ["snailfish", 0, -54, -19, 41, 19, 0], "clown": ["clownfish", 0, -59, -34, 46, 30, 0], "shark": ["reef-shark", 0, -67, -36, 56, 29, 0], "dolphin": ["dolphin", 0, -63, -33, 60, 25, 0], "whale": ["whale", 0, -67, -21, 57, 25, 0], "whale:whale": ["whale", 0, -67, -21, 57, 25, 0], "whale:sperm": ["spermwhale", 0, -67, -21, 56, 25, 0], "turtle": ["sea-turtle", 0, -51, -25, 57, 35, 0], "turtle:land": ["tortoise", 0, -46, -52, 46, 2, 1], "jelly": ["jellyfish", 0, -32, -47, 31, 57, 0], "squid": ["squid", 0, -62, -21, 65, 18, 0], "squid:giant": ["squid", 0, -62, -21, 65, 18, 0], "octopus": ["octopus", 0, -62, -89, 61, 1, 1], "dumbo": ["dumbo", 0, -51, -32, 51, 28, 0], "angler": ["angler", 0, -53, -50, 48, 26, 0], "cucumber": ["cucumber", 0, -42, -16, 42, 18, 1], "shrimp": ["cleaner-shrimp", 0, -55, -19, 60, 20, 0], "chrysalis": ["chrysalis", 0, -40, -98, 40, 29, 0], "butterfly": ["butterfly", 0, -74, -61, 74, 58, 0], "tadpole:1": ["tad1", 0, -59, -22, 46, 23, 0], "tadpole:2": ["tad2", 0, -59, -22, 46, 43, 0], "tadpole:3": ["tad3", 0, -31, -25, 48, 43, 0], "chick": ["chick", 0, -45, -57, 66, 46, 0], "hen": ["chicken", 0, -67, -75, 50, 47, 0], "bee": ["honeybee", 0, -54, -57, 47, 22, 0], "caterpillar": ["omida", 0, -102, -34, 84, 53, 0], "leafeggs": ["oua", 0, -99, -26, 90, 83, 0], "nest": ["nest", 0, -86, -32, 78, 51, 0], "hatch": ["hatch", 0, -80, -59, 73, 54, 0], "anemone": ["anemone", 0, -46, -77, 51, 3, 0], "lilypad": ["lilypad", 0, -74, -20, 74, 20, 1] }, C: { "jelly": ["jellyfish", 0, -25, -16, 24, 64, 0], "trilobite": ["trilobite", 0, -50, -22, 58, 21, 1], "anomalo": ["anomalo", 0, -62, -18, 46, 18, 0], "shrimp": ["cleaner-shrimp", 0, -48, -22, 62, 35, 0], "squid": ["squid", 0, -69, -15, 75, 14, 0], "squid:ortho": ["ortho", 0, -66, -10, 36, 9, 0], "fish:jawless": ["jawless", 0, -61, -19, 51, 16, 0], "fish": ["reef-fish", 0, -59, -31, 50, 25, 0], "fish:placoderm": ["placoderm", 0, -59, -33, 50, 21, 0], "shark": ["reef-shark", 0, -70, -37, 56, 15, 0], "scorpion:sea": ["eurypterid", 0, -74, -11, 46, 9, 1], "scorpion": ["scorp", 0, -44, -49, 46, 2, 1], "ammonite": ["ammonite", 0, -34, -31, 48, 30, 0], "turtle": ["sea-turtle", 0, -36, -14, 43, 7, 0], "turtle:land": ["tortoise", 0, -46, -52, 46, 2, 1], "whale": ["whale", 0, -67, -13, 58, 13, 0], "dolphin": ["dolphin", 0, -62, -32, 60, 12, 0], "lizard": ["lizard", 0, -64, -18, 52, 3, 1], "lizard:tetrapod": ["tetrapod", 0, -65, -20, 52, 3, 1], "lizard:dimetro": ["dimetro", 0, -64, -58, 52, 4, 1], "frog": ["frog", 0, -34, -40, 34, 3, 1], "mouse": ["rat", "rat_w", -76, -34, 45, 3, 1], "horse": ["horse", "horse_w", -50, -93, 49, 3, 1], "horse:deer": ["deer", "deer_w", -45, -115, 49, 2, 1], "ape": ["ape", 0, -31, -71, 41, 4, 1], "ape:monkey": ["monkey", 0, -65, -61, 37, 4, 1], "giraffe": ["giraffe", "giraffe_w", -33, -144, 47, 3, 1], "elephant": ["elephant", "elephant_w", -47, -89, 65, 7, 1], "elephant:mammoth": ["mammoth", 0, -47, -99, 75, 7, 1], "cat": ["tiger", 0, -65, -57, 45, 4, 1], "cat:saber": ["saber", 0, -48, -57, 45, 4, 1], "dragonfly": ["dragonfly", 0, -49, -42, 26, 10, 0], "bird": ["pigeon", 0, -46, -25, 34, 6, 0], "bird:archae": ["archae", 0, -46, -26, 36, 10, 0], "bird:owl": ["owl", 0, -46, -25, 34, 6, 1], "bird:eagle": ["eagle", 0, -44, -52, 37, 30, 0], "bat": ["bat", 0, -49, -28, 49, 13, 0] } };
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
