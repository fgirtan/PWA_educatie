/* ============================================================
   ART — biblioteca comună de desen pentru module
   Scopul: desene ilustrate, nu schematice. Lumină moale, umbre,
   gradienți, contururi curbe, etichete lizibile, mișcare cu easing.
   Toate funcțiile primesc ctx ca prim argument și NU lasă starea
   ctx modificată (save/restore intern).
   ============================================================ */
(function () {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- paletă comună (aceleași culori în toate modulele) ---------- */
  const C = {
    ink: '#0b1020', night: '#070b18', deep: '#0d1530',
    text: '#f4f7ff', dim: 'rgba(226,234,255,0.72)',
    blood: '#e8394f', bloodHi: '#ff7a88', vein: '#3d63e0', veinHi: '#8aa8ff',
    skin: '#f2b8a0', bone: '#efe6d2', boneShade: '#b9ab8c',
    fire: '#ff7a2f', flame: '#ffc94a', lava: '#ff5a1f',
    sky: '#5aa8f0', skyHi: '#bfe3ff', grass: '#4caf50', grassDk: '#2e7d32', soil: '#7a5536', rock: '#8a8f99',
    water: '#2a8fd8', waterDk: '#0b3d78', sand: '#e9cf8f',
    metal: '#aab4c4', metalDk: '#5b6577', copper: '#d0843f', gold: '#ffcf4a',
    electric: '#5ee7ff', spark: '#fff6b0', good: '#4ade80', bad: '#ff5a6a',
    space: '#e9b95c', body: '#c5322d', how: '#ffc52e', earth: '#f0a43a'
  };

  /* ---------- easing ---------- */
  const ease = {
    inOut: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    back: (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    elastic: (t) => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1,
    sine: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t)
  };
  /* apropiere lină (independentă de framerate): v = Art.damp(v, țintă, 8, dt) */
  const damp = (v, target, k, dt) => lerp(v, target, 1 - Math.exp(-k * dt));
  /* arc (spring) — st = {x, v}; returnează x */
  function spring(st, target, dt, k, d) { k = k || 120; d = d || 14; const a = (target - st.x) * k - st.v * d; st.v += a * dt; st.x += st.v * dt; return st.x; }

  /* ---------- zgomot lin (pentru mișcări organice) ---------- */
  const P = new Uint8Array(512); (function () { const p = []; for (let i = 0; i < 256; i++) p[i] = i; let s = 1337; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; })();
  function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); const g = (h, d) => ((P[h & 255] & 1) ? d : -d) * (0.5 + (P[(h + 77) & 255] / 255) * 0.5); return lerp(g(i, f), g(i + 1, f - 1), u) * 2; }
  function noise2(x, y) { const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, xf = x - Math.floor(x), yf = y - Math.floor(y); const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const gr = (h, dx, dy) => { const k = h & 3; return (k & 1 ? -dx : dx) + (k & 2 ? -dy : dy); }; const aa = P[P[X] + Y], ab = P[P[X] + Y + 1], ba = P[P[X + 1] + Y], bb = P[P[X + 1] + Y + 1]; return lerp(lerp(gr(aa, xf, yf), gr(ba, xf - 1, yf), u), lerp(gr(ab, xf, yf - 1), gr(bb, xf - 1, yf - 1), u), v); }
  /* tremur organic pentru un obiect: Art.wobble(t, seed, amplitudine) */
  const wobble = (t, seed, amp) => noise1(t * 0.9 + seed * 13.7) * (amp || 1);

  /* ---------- culori ---------- */
  function hex(c) { if (c[0] !== '#') return null; let h = c.slice(1); if (h.length === 3) h = h.split('').map((x) => x + x).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(c, a) { const r = hex(c); return r ? 'rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + a + ')' : c; }
  function mix(c1, c2, t) { const a = hex(c1), b = hex(c2); if (!a || !b) return c1; return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')'; }
  const shade = (c, t) => t >= 0 ? mix(c, '#ffffff', t) : mix(c, '#000000', -t);

  /* ============================================================
     LUMILE — fiecare secțiune are materialul ei (hârtie, cerneală, etichete).
     Art.world(id) e chemat la deschiderea unui modul.
     space = planetariu (cerneală, alamă) · body = planșă anatomică (hârtie, cerneală verde)
     how = masă de atelier (covor albastru de tăiat, bandă embosată) · earth = atlas tipărit (hârtie decupată)
     ============================================================ */
  const WORLDS = {
    space: { ink: '#0b1424', paper: '#f2e6c8', accent: '#e9b95c', label: 'brass' },
    body: { ink: '#1d332d', paper: '#fbf8ec', accent: '#c5322d', label: 'paper', light: true },
    how: { ink: '#10161d', paper: '#ffe9a3', accent: '#ffc52e', label: 'tape' },
    earth: { ink: '#22301f', paper: '#fbf1d6', accent: '#f0a43a', label: 'cut' }
  };
  let WLD = WORLDS.space; WLD.id = 'space'; for (const k in WORLDS) WORLDS[k].id = k;
  let MOD = ''; /* modulul deschis: îi alege decorul propriu (stage.js) */
  const world = (id, mod) => { if (id && WORLDS[id]) { WLD = WORLDS[id]; MOD = mod || ''; } return WLD; };
  /* culoare de text → varianta ei de cerneală, lizibilă pe hârtie (păstrează nuanța) */
  const _ink = new Map();
  function inkOf(c, base) {
    const key = c + base; let r = _ink.get(key); if (r) return r;
    let m = c[0] === '#' ? hex(c).concat(1) : (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); if (m.length < 4) m = m.concat(1);
    const mx = Math.max(m[0], m[1], m[2]), mn = Math.min(m[0], m[1], m[2]), sat = mx ? (mx - mn) / mx : 0, lum = (0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2]) / 255;
    if (lum < 0.42) r = c; else if (sat < 0.17) r = m[3] < 0.95 ? rgba(base, Math.max(0.72, m[3])) : base;
    else { const hi = [0, 1, 2].map((i) => (m[i] - mn) / (mx - mn || 1)), y = 0.3 * hi[0] + 0.59 * hi[1] + 0.11 * hi[2], k = Math.min(0.82, 0.25 / Math.max(0.12, y)); r = 'rgb(' + hi.map((v) => Math.round((0.06 + v * k) * 255)).join(',') + ')'; }
    if (_ink.size > 600) _ink.clear(); _ink.set(key, r); return r;
  }

  /* ---------- umbra granulată (ca într-o serigrafie) ----------
     Art.grainFill(ctx, x0,y0, x1,y1, {dark, light}) umple DRUMUL CURENT cu puncte tot mai dese
     spre (x1,y1) — umbra — și puncte calde spre (x0,y0) — lumina. Fără decupaj, deci e ieftină. */
  const TH = [48, 128, 320], _gp = {};
  function grainTile(h0, rgb, flip) {
    /* rampa [0,h0], apoi prelungiri constante: plin, respectiv gol (în ordinea cerută de repetare) */
    const h = Math.round(h0 * 2.4), c = document.createElement('canvas'); c.width = 97; c.height = h; const x = c.getContext('2d'), d = x.createImageData(97, h); let s = 4243 + h;
    for (let j = 0; j < h; j++) { const v = j / h0, w = v <= 1 ? v : v < 1.7 ? 1 : 0, u = flip ? 1 - w : w, p = Math.pow(Math.max(0, (u - 0.18) / 0.82), 1.7); for (let i = 0; i < 97; i++) { s = (s * 16807) % 2147483647; const o = (j * 97 + i) * 4; d.data[o] = rgb[0]; d.data[o + 1] = rgb[1]; d.data[o + 2] = rgb[2]; d.data[o + 3] = s / 2147483647 < p ? 255 : 0; } }
    x.putImageData(d, 0, 0); return c;
  }
  /* aspect realist (implicit): umbrire lină, fără granule, benzi de hârtie sau fețe; cu ?clasic rămâne aspectul vechi */
  const REAL = !/[?&]clasic\b/.test(location.search);
  /* volum lin pe drumul curent: lumină spre (x0,y0), umbră spre (x1,y1) */
  function realFill(ctx, x0, y0, x1, y1, o) {
    const ga = ctx.globalAlpha, d = o.dark === 0 ? 0 : o.dark || 0.3, l = o.light === 0 ? 0 : o.light || 0.26, g = ctx instanceof CanvasRenderingContext2D ? rawLin.call(ctx, x0, y0, x1, y1) : ctx.createLinearGradient(x0, y0, x1, y1), c = o.skin ? '110,40,20' : '10,12,24';
    if (l) { g.addColorStop(0, 'rgba(255,250,236,' + (l * 0.9).toFixed(3) + ')'); g.addColorStop(0.18, 'rgba(255,250,236,' + (l * 0.5).toFixed(3) + ')'); g.addColorStop(0.42, 'rgba(255,250,236,0)'); }
    if (d) { g.addColorStop(l ? 0.421 : 0, 'rgba(' + c + ',0)'); g.addColorStop(0.72, 'rgba(' + c + ',' + (d * 0.42).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c + ',' + (d * 1.05).toFixed(3) + ')'); }
    ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = ga;
  }
  function grainFill(ctx, x0, y0, x1, y1, o) {
    o = o || {}; const L = Math.hypot(x1 - x0, y1 - y0); if (!(L > 0.5)) return;
    if (REAL) return realFill(ctx, x0, y0, x1, y1, o);
    const T = ctx.getTransform(), sc = Math.hypot(T.a, T.b), px = L * sc; if (px < 9) return;
    const ti = px < 80 ? 0 : px < 210 ? 1 : 2, th = TH[ti], k = L / th, kx = Math.max(0.6, Math.min(1.5, k * sc)) / sc, a = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
    const m = new DOMMatrix([Math.cos(a) * kx, Math.sin(a) * kx, -Math.sin(a) * k, Math.cos(a) * k, x0, y0]), ga = ctx.globalAlpha;
    const put = (kind, al) => { const key = kind + ti; let p = _gp[key]; if (!p) p = _gp[key] = ctx.createPattern(grainTile(th, kind === 'd' ? [28, 14, 48] : kind === 's' ? [186, 92, 58] : [255, 246, 214], kind === 'l'), 'repeat'); p.setTransform(m); ctx.globalAlpha = ga * al; ctx.fillStyle = p; ctx.fill(); };
    if (o.dark !== 0) put(o.skin ? 's' : 'd', o.dark || 0.3); if (o.light !== 0) put('l', o.light || 0.26); ctx.globalAlpha = ga;
  }

  /* TREPTE: trecerile dintre două culori opace se taie în benzi, ca straturi de hârtie; luminile (culori transparente) rămân moi.
     Art.soft = true păstrează trecerile line (creaturile desenate după imagini de referință). */
  /* valoare 0..1 tăiată în n trepte, cu margini abia netezite */
  function band(v, n) { v = clamp(v, 0, 1) * n; const i = Math.floor(v), q = v - i; return Math.min(1, (i + clamp((q - 0.5) * 9 + 0.5, 0, 1)) / n); }
  const rawLin = CanvasRenderingContext2D.prototype.createLinearGradient, _pc = {};
  function parse(c) {
    if (_pc[c] !== undefined) return _pc[c]; let r = null;
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)) r = hex(c); else { const m = /^rgb\((\d+), ?(\d+), ?(\d+)\)$/.exec(c); if (m) r = [+m[1], +m[2], +m[3]]; }
    return (_pc[c] = r);
  }
  for (const kind of ['createLinearGradient', 'createRadialGradient']) {
    const P = CanvasRenderingContext2D.prototype, base = P[kind];
    P[kind] = function () {
      const g = base.apply(this, arguments); if (REAL || window.Art.soft) return g;
      const len = kind === 'createLinearGradient' ? Math.hypot(arguments[2] - arguments[0], arguments[3] - arguments[1]) : arguments[5], add = g.addColorStop, soft = Math.min(0.2, 1.2 / Math.max(1, len)); let po = -1, pc = null;
      g.addColorStop = function (o, c) {
        const k = parse(c);
        if (k && pc && o - po > 0.06) {
          const d = Math.abs(k[0] - pc[0]) + Math.abs(k[1] - pc[1]) + Math.abs(k[2] - pc[2]), n = d < 24 ? 1 : o - po > 0.6 ? 4 : o - po > 0.3 ? 3 : 2;
          for (let i = 0; i < n && n > 1; i++) { const q = i / (n - 1), a = po + (o - po) * i / n, b = po + (o - po) * (i + 1) / n, col = 'rgb(' + Math.round(lerp(pc[0], k[0], q)) + ',' + Math.round(lerp(pc[1], k[1], q)) + ',' + Math.round(lerp(pc[2], k[2], q)) + ')'; add.call(g, Math.min(b, a + (i ? soft : 0)), col); add.call(g, b, col); }
        }
        add.call(g, o, c); po = o; pc = k;
      };
      return g;
    };
  }

  /* ---------- fundaluri (scene) ---------- */
  /* fundal cu lumină moale + vignetă; opts: {top, bottom, glow:[x,y,r,color], vignette} */
  function backdrop(ctx, W, H, o) {
    o = o || {};
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.top || '#121a38'); g.addColorStop(1, o.bottom || '#05070f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const glows = o.glows || (o.glow ? [o.glow] : []);
    for (const gl of glows) { const r = ctx.createRadialGradient(gl[0], gl[1], 0, gl[0], gl[1], gl[2]); r.addColorStop(0, gl[3]); r.addColorStop(1, rgba('#000000', 0)); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H); }
    if (o.vignette !== false) vignette(ctx, W, H, o.vignette || 0.55);
    ctx.restore();
  }
  function vignette(ctx, W, H, a) { ctx.save(); const r = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.62); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,' + (a === undefined ? 0.55 : a) + ')'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  /* cer de zi cu soare/nori; t = timp; opts: {sun:[x,y], top, bottom} */
  function daySky(ctx, W, H, o) {
    o = o || {}; ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.top || '#3f8fe0'); g.addColorStop(1, o.bottom || '#cfe9ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (o.sun) { const [sx, sy] = o.sun, r = Math.min(W, H) * 0.5; const s = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); s.addColorStop(0, 'rgba(255,250,220,0.95)'); s.addColorStop(0.08, 'rgba(255,236,170,0.7)'); s.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = s; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  /* stele (deterministe) — pentru scene de spațiu */
  const _stars = {};
  function stars(ctx, W, H, t, o) {
    o = o || {}; const n = o.n || Math.round(Math.min(260, W * H / 5200)); const key = n + '_' + Math.round(W) + '_' + Math.round(H);
    if (!_stars[key]) { let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; _stars[key] = Array.from({ length: n }, () => ({ x: rnd() * W, y: rnd() * H, r: Math.pow(rnd(), 3) * 1.6 + 0.35, p: rnd() * TAU, s: 0.4 + rnd() * 1.6, h: rnd() })); }
    ctx.save();
    for (const st of _stars[key]) { const a = (o.alpha || 1) * (0.45 + 0.55 * Math.abs(Math.sin((t || 0) * st.s + st.p))); ctx.fillStyle = st.h < 0.15 ? 'rgba(170,200,255,' + a + ')' : st.h > 0.92 ? 'rgba(255,215,170,' + a + ')' : 'rgba(255,255,255,' + a + ')'; ctx.beginPath(); ctx.arc(st.x + (o.dx || 0) * st.r % W, st.y, st.r, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  /* nor decupat: talpă dreaptă, coame rotunde, umbră granulată (3 siluete, pre-desenate) */
  const CL = [[[-0.92, 0.18, 0.34], [-0.42, -0.12, 0.52], [0.2, -0.34, 0.62], [0.78, 0.02, 0.44], [1.12, 0.24, 0.26]], [[-1.05, 0.22, 0.28], [-0.62, -0.02, 0.44], [-0.05, -0.22, 0.5], [0.5, -0.1, 0.5], [1, 0.16, 0.34]], [[-0.8, 0.14, 0.38], [-0.2, -0.3, 0.6], [0.45, -0.02, 0.44], [0.95, 0.2, 0.3]]];
  function cloud(ctx, x, y, s, a, tint) {
    if (!(s > 0.5)) return; const v = Math.abs(Math.round(s * 7.3)) % 3, big = s * (ctx.getTransform().a || 1) > 90 ? 220 : 90;
    const im = cached('cl' + v + (tint || ''), big * 3, big * 1.7, (c, w, h) => { const k = big * 1.02, X = w / 2, Y = h * 0.66; c.beginPath(); c.moveTo(X - 1.18 * k, Y + 0.5 * k); for (const [dx, dy, r] of CL[v]) { c.moveTo(X + dx * k + r * k, Y + dy * k); c.arc(X + dx * k, Y + dy * k, r * k, 0, TAU); } roundRectSub(c, X - 1.24 * k, Y + 0.02 * k, 2.58 * k, 0.5 * k, 0.25 * k);
      c.fillStyle = tint || '#fdf7ea'; c.fill(); c.globalCompositeOperation = 'source-atop'; c.beginPath(); c.rect(0, 0, w, h); const g = c.createLinearGradient(0, Y - 0.1 * k, 0, Y + 0.52 * k); g.addColorStop(0, 'rgba(120,150,190,0)'); g.addColorStop(1, 'rgba(120,150,190,0.5)'); c.fillStyle = g; c.fill(); c.beginPath(); c.rect(0, 0, w, h); grainFill(c, 0, Y - 0.6 * k, 0, Y + 0.56 * k, { dark: 0.17, light: 0 }); });
    ctx.save(); ctx.globalAlpha *= a === undefined ? 0.95 : a; const q = s / (big * 1.02); ctx.drawImage(im, x - im.width * q / 2, y - im.height * 0.66 * q, im.width * q, im.height * q); ctx.restore();
  }
  function roundRectSub(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---------- lumină și umbre ---------- */
  /* halou luminos (aditiv) */
  function glow(ctx, x, y, r, color, a) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(color, a === undefined ? 0.8 : a)); g.addColorStop(0.35, rgba(color, (a === undefined ? 0.8 : a) * 0.35)); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
  }
  /* umbră de contact sub un obiect (elipsă difuză) */
  function groundShadow(ctx, x, y, rx, ry, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(0,0,0,' + (a === undefined ? 0.45 : a) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  /* umbră moale pentru tot ce desenezi în fn() */
  function softShadow(ctx, fn, o) { o = o || {}; ctx.save(); ctx.shadowColor = o.color || 'rgba(0,0,0,0.45)'; ctx.shadowBlur = o.blur === undefined ? 18 : o.blur; ctx.shadowOffsetY = o.dy === undefined ? 6 : o.dy; ctx.shadowOffsetX = o.dx || 0; fn(); ctx.restore(); }

  /* ---------- volume (corpuri cu lumină) ---------- */
  /* sferă cu lumină din stânga-sus, umbră proprie și reflex */
  function sphere(ctx, x, y, r, color, o) {
    o = o || {}; const lx = o.lx === undefined ? -0.38 : o.lx, ly = o.ly === undefined ? -0.42 : o.ly;
    ctx.save();
    /* culoare plată, o semilună de umbră tăiată net, granulație și o pată de lumină */
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill();
    if (r > 3) {
      ctx.save(); ctx.clip(); ctx.fillStyle = shade(color, -0.2); ctx.beginPath(); ctx.arc(x, y, r * 1.1, 0, TAU); ctx.arc(x + lx * r * 0.62, y + ly * r * 0.62, r * 1.02, 0, TAU, true); ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); grainFill(ctx, x + lx * r * 2, y + ly * r * 2, x - lx * r * 1.8, y - ly * r * 1.8);
      if (o.gloss !== false) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x + lx * r * 1.25, y + ly * r * 1.25, r * 0.2, r * 0.12, Math.atan2(ly, lx) + Math.PI / 2, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  }
  /* umple calea curentă cu un gradient „volum” (lumină sus-stânga) */
  function volumeFill(ctx, x0, y0, x1, y1, color) {
    ctx.fillStyle = color; ctx.fill(); grainFill(ctx, x0, y0, x1, y1, { dark: 0.38, light: 0.3 });
  }
  /* cilindru orizontal/vertical (țevi, pistoane, axe) — x,y = colț, w,h */
  function cylinder(ctx, x, y, w, h, color, vertical) {
    ctx.save(); const g = vertical ? ctx.createLinearGradient(x, 0, x + w, 0) : ctx.createLinearGradient(0, y, 0, y + h);
    for (const [a, b, c] of [[0, 0.16, shade(color, -0.1)], [0.16, 0.34, shade(color, 0.34)], [0.34, 0.72, color], [0.72, 1, shade(color, -0.26)]]) { g.addColorStop(a, c); g.addColorStop(b, c); }
    ctx.fillStyle = g; roundRectPath(ctx, x, y, w, h, Math.min(w, h) * 0.18); ctx.fill(); if (vertical) grainFill(ctx, x, y, x + w, y); else grainFill(ctx, x, y, x, y + h); ctx.restore();
  }
  /* metal periat (plăci, carcase) */
  function metalPlate(ctx, x, y, w, h, r, color) {
    ctx.save(); roundRectPath(ctx, x, y, w, h, r);
    const c = color || C.metal; ctx.fillStyle = c; ctx.fill(); grainFill(ctx, x, y, x + Math.min(w, h) * 0.5, y + h * 1.1, { dark: 0.3, light: 0.26 });
    ctx.save(); ctx.clip(); ctx.fillStyle = shade(c, 0.3); ctx.fillRect(x, y, w, Math.max(1.5, Math.min(5, h * 0.05))); ctx.fillStyle = shade(c, -0.3); ctx.fillRect(x, y + h - Math.max(2, Math.min(6, h * 0.06)), w, 8); ctx.restore(); ctx.restore();
  }

  /* ---------- forme ---------- */
  function roundRectPath(ctx, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  /* drum neted (Catmull-Rom) prin puncte [[x,y],...]; closed = buclă */
  function smoothPath(ctx, pts, closed, tension) {
    const n = pts.length; if (n < 2) return; const k = (tension === undefined ? 0.5 : tension) / 3;
    const at = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    ctx.moveTo(pts[0][0], pts[0][1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2); ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]); }
    if (closed) ctx.closePath();
  }
  /* formă decupată: culoare plată + umbră granulată + (opțional) contur. shape = puncte [[x,y]…] sau funcție(ctx) care desenează drumul.
     o: { t: tensiune (0 = colțuri drepte), box: [x0,y0,x1,y1] direcția umbrei, dark, light, line: culoare contur, lw } */
  function cut(ctx, shape, col, o) {
    o = o || {}; let b = o.box; ctx.beginPath();
    if (typeof shape === 'function') shape(ctx);
    else {
      if (o.t === 0) { shape.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); } else smoothPath(ctx, shape, true, o.t);
      if (!b) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of shape) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } const w = x1 - x0, h = y1 - y0, m = Math.min(w, h); b = w > h * 2 ? [x0, y0, x0 + h * 0.3, y1] : h > w * 2 ? [x0, y0, x1, y0 + w * 0.3] : [x0 + w * 0.15, y0, x0 + w * 0.15 + m * 0.75, y0 + m]; if (Math.max(w, h) <= m * 2) { const k = Math.max(w, h) / m; b[2] = b[0] + (b[2] - b[0]) * k; b[3] = b[1] + (b[3] - b[1]) * k; } }
    }
    ctx.fillStyle = col; ctx.fill(); if (b) grainFill(ctx, b[0], b[1], b[2], b[3], { dark: o.dark === undefined ? 0.42 : o.dark, light: o.light === undefined ? 0.28 : o.light });
    if (o.line) { ctx.strokeStyle = o.line; ctx.lineWidth = o.lw || 2; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  /* stea cu coroană de flăcări tăiate din hârtie. cols = [miez, pete, flacără scurtă, flacără lungă] */
  function star(ctx, cx, cy, R, t, cols, o) {
    o = o || {}; const len = o.len === undefined ? 1 : o.len;
    for (const [n, q, col, sp] of [[14, 0.62, cols[3], 0.05], [11, 0.38, cols[2], -0.07]]) {
      ctx.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t * sp, b = TAU / n, h = R * (1 + q * len * (1 + 0.12 * Math.sin(i * 2.4 + t * 1.2))), p = (k, e) => [cx + Math.cos(a + b * k) * e, cy + Math.sin(a + b * k) * e], p0 = p(-0.5, R * 0.98), p1 = p(0.12, h), p2 = p(0.5, R * 0.98), c1 = p(-0.2, R * (1 + 0.16 * len)), c2 = p(0.2, R * (1 + 0.12 * len)); i ? ctx.lineTo(p0[0], p0[1]) : ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(c1[0], c1[1], p1[0], p1[1]); ctx.quadraticCurveTo(c2[0], c2[1], p2[0], p2[1]); }
      ctx.closePath(); ctx.fillStyle = col; ctx.fill(); grainFill(ctx, cx - R, cy - R * 1.4, cx + R, cy + R * 1.4, { dark: 0.22, light: 0.3 });
    }
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = cols[0]; ctx.fill(); grainFill(ctx, cx - R, cy - R, cx + R * 0.9, cy + R, { dark: 0.16, light: 0.5 });
    if (o.face) {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(R, R); ctx.lineCap = 'round'; ctx.strokeStyle = '#7a3420'; ctx.lineWidth = 0.07; const bl = (t % 4.3) < 0.15;
      for (const s of [-1, 1]) { if (bl) { ctx.beginPath(); ctx.moveTo(s * 0.34 - 0.1, -0.1); ctx.lineTo(s * 0.34 + 0.1, -0.1); ctx.stroke(); } else { ctx.fillStyle = '#5a2418'; ctx.beginPath(); ctx.ellipse(s * 0.34, -0.1, 0.085, 0.125, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 0.34 - 0.025, -0.15, 0.035, 0, TAU); ctx.fill(); } ctx.fillStyle = cols[2]; ctx.beginPath(); ctx.ellipse(s * 0.58, 0.16, 0.15, 0.1, 0, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.arc(0, 0.08, 0.3, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke(); ctx.restore();
    } else { ctx.fillStyle = cols[1]; for (const [a, d2, q] of [[0.4, 0.5, 0.17], [2.5, 0.45, 0.12], [4.3, 0.55, 0.2], [5.4, 0.2, 0.09]]) { ctx.beginPath(); ctx.arc(cx + Math.cos(a + t * 0.05) * R * d2, cy + Math.sin(a + t * 0.05) * R * d2, R * q, 0, TAU); ctx.fill(); } }
  }
  /* formă organică („blob”) în jurul (x,y), care respiră ușor în timp */
  function blob(ctx, x, y, r, t, o) {
    o = o || {}; const n = o.points || 9, amp = o.amp === undefined ? 0.12 : o.amp, seed = o.seed || 0, sx = o.sx || 1, sy = o.sy || 1;
    const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (1 + amp * noise2(Math.cos(a) + seed, Math.sin(a) + (t || 0) * 0.3)); pts.push([x + Math.cos(a) * rr * sx, y + Math.sin(a) * rr * sy]); }
    ctx.beginPath(); smoothPath(ctx, pts, true); return pts;
  }
  /* tub (vas de sânge, cablu, țeavă) de-a lungul unui drum neted, cu luciu */
  function tube(ctx, pts, width, color, o) {
    o = o || {}; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); smoothPath(ctx, pts, o.closed);
    ctx.strokeStyle = shade(color, -0.5); ctx.lineWidth = width + Math.max(2, width * 0.18); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
    ctx.strokeStyle = rgba('#ffffff', o.gloss === undefined ? 0.28 : o.gloss); ctx.lineWidth = Math.max(1, width * 0.22);
    ctx.save(); ctx.translate(-width * 0.18, -width * 0.18); ctx.beginPath(); smoothPath(ctx, pts, o.closed); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  /* punct pe drum neted (pentru particule care curg): returnează {x,y,angle} la fracția u ∈ [0,1] */
  function pathSampler(pts, closed, steps) {
    steps = steps || 24; const out = []; const n = pts.length; const at = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2); for (let s = 0; s < steps; s++) { const t = s / steps, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((d) => 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3))); } }
    out.push(closed ? out[0] : pts[n - 1].slice());
    const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    const len = cum[cum.length - 1];
    return { len: len, at: function (u) { u = closed ? ((u % 1) + 1) % 1 : clamp(u, 0, 1); const d = u * len; let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] < d) lo = m; else hi = m; } const k = (d - cum[lo]) / ((cum[hi] - cum[lo]) || 1); return { x: lerp(out[lo][0], out[hi][0], k), y: lerp(out[lo][1], out[hi][1], k), angle: Math.atan2(out[hi][1] - out[lo][1], out[hi][0] - out[lo][0]) }; } };
  }
  /* săgeată curbă, prietenoasă */
  function arrow(ctx, x0, y0, x1, y1, o) {
    o = o || {}; const col = o.color || '#ffffff', w = o.width || 4, bend = o.bend || 0;
    const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); ctx.setLineDash([]);
    const a = Math.atan2(y1 - my, x1 - mx), h = w * 3.2;
    ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * h * 0.4, y1 + Math.sin(a) * h * 0.4); ctx.lineTo(x1 - Math.cos(a - 0.5) * h, y1 - Math.sin(a - 0.5) * h); ctx.lineTo(x1 - Math.cos(a + 0.5) * h, y1 - Math.sin(a + 0.5) * h); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ---------- text ---------- */
  const FONT = 'Andika, "Segoe UI", system-ui, sans-serif';
  /* mărime de font care crește cu ecranul (U = api.unit) */
  const fs = (U, k, min) => Math.max(min || 12, Math.round(U * (k || 0.055)));
  function font(px, weight) { return (weight || 700) + ' ' + Math.round(px) + 'px ' + FONT; }
  /* text cu contur — lizibil peste orice desen. Pe planșele luminoase (Corpul) devine cerneală pe hârtie. */
  function text(ctx, s, x, y, o) {
    if (window.Art.mute) return;
    o = o || {}; const lt = WLD.light && !o.raw, size = o.size || 15; s = String(s); ctx.save(); ctx.font = font(size, o.weight); ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.baseline || 'middle';
    const col = lt ? inkOf(o.color || '#ffffff', WLD.ink) : (o.color || C.text);
    const em = window.Glyphs && inlineGlyph(ctx, s, x, y, size, col); if (em) { s = em.s; x = em.x; ctx.textAlign = em.al; }
    if (o.halo !== false) { ctx.lineJoin = 'round'; ctx.strokeStyle = lt ? 'rgba(251,248,236,0.9)' : (o.haloColor || rgba(WLD.ink, 0.8)); ctx.lineWidth = Math.max(3, size * 0.32); ctx.strokeText(s, x, y); }
    ctx.fillStyle = col; ctx.fillText(s, x, y); if (em) em.draw(); ctx.restore();
  }
  /* un emoji la începutul unui text de pe canvas → pictograma noastră */
  function inlineGlyph(ctx, s, x, y, size, col) {
    const G = window.Glyphs; G.RE.lastIndex = 0; const m = G.RE.exec(s); if (!m || m.index !== 0) return null; const n = G.nameOf(m[0]); if (!n) return null;
    const r = s.slice(m[0].length).trimStart(), gw = size * 1.15, gap = r ? size * 0.3 : 0, tw = r ? ctx.measureText(r).width : 0, w = gw + gap + tw, al = ctx.textAlign;
    const x0 = al === 'left' || al === 'start' ? x : al === 'right' || al === 'end' ? x - w : x - w / 2;
    return { s: r, x: x0 + gw + gap, al: 'left', w: w, draw: () => G.draw(ctx, n, x0 + gw / 2, y, gw, col, WLD.accent) };
  }
  /* etichetă, opțional cu linie spre un punct (tx,ty). Forma ține de lume: placă de alamă, bilețel de planșă, bandă embosată, hârtie decupată */
  const PAPER_L = { paper: 1, cut: 1 };
  function label(ctx, s, x, y, o) {
    if (window.Art.mute) return { x: x, y: y, w: 0, h: 0 };
    o = o || {}; const k = WLD.label, size = o.size || 14, onPaper = PAPER_L[k], ink = WLD.ink; s = String(s); ctx.save(); ctx.font = font(size, o.weight || 700);
    ctx.textAlign = 'left'; const em = window.Glyphs && inlineGlyph(ctx, s, 0, y, size, '#000');
    const tw = em ? em.w : ctx.measureText(s).width, w = tw + size * (k === 'tape' ? 0.95 : 1.1), h = size * (k === 'tape' ? 1.62 : 1.72);
    const bx = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2, by = y - h / 2, custom = o.bg && o.bg !== LABEL_BG && !/^rgba\(10/.test(o.bg);
    const col = onPaper && !custom ? inkOf(o.color || '#ffffff', ink) : (o.color || (k === 'brass' ? '#f4ead2' : C.text));
    if (o.tx !== undefined) { const lc = onPaper ? ink : (o.lineColor || (k === 'tape' ? '#ffffff' : '#e9b95c')); ctx.strokeStyle = lc; ctx.globalAlpha *= 0.85; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(o.tx, o.ty); ctx.lineTo(clamp(o.tx, bx, bx + w), clamp(o.ty, by, by + h)); ctx.stroke(); ctx.globalAlpha /= 0.85; ctx.fillStyle = onPaper ? WLD.paper : ink; ctx.beginPath(); ctx.arc(o.tx, o.ty, 3.4, 0, TAU); ctx.fill(); ctx.stroke(); }
    if (k === 'cut') { const q = h * 0.14; ctx.beginPath(); ctx.moveTo(bx + q * 0.4, by + q * 0.7); ctx.lineTo(bx + w - q * 0.8, by); ctx.lineTo(bx + w, by + h - q * 0.5); ctx.lineTo(bx + q, by + h); ctx.closePath(); }
    else roundRectPath(ctx, bx, by, w, h, k === 'brass' ? h / 2 : k === 'tape' ? 2.5 : 2);
    if (k === 'cut') { ctx.save(); ctx.translate(1.5, 2.5); ctx.fillStyle = 'rgba(25,30,20,0.28)'; ctx.fill(); ctx.restore(); ctx.beginPath(); const q = h * 0.14; ctx.moveTo(bx + q * 0.4, by + q * 0.7); ctx.lineTo(bx + w - q * 0.8, by); ctx.lineTo(bx + w, by + h - q * 0.5); ctx.lineTo(bx + q, by + h); ctx.closePath(); }
    ctx.fillStyle = custom ? o.bg : onPaper ? WLD.paper : k === 'tape' ? '#151b24' : 'rgba(11,20,36,0.9)'; ctx.fill();
    if (k === 'tape' && !custom) { ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.fillRect(bx, by + 1, w, h * 0.16); ctx.fillRect(bx, by + h * 0.84 - 1, w, h * 0.16); }
    if (o.border !== false) { const b = typeof o.border === 'string' ? o.border : k === 'paper' ? ink : k === 'brass' ? 'rgba(233,185,92,0.6)' : null; if (b) { ctx.strokeStyle = b; ctx.lineWidth = k === 'paper' ? 1.3 : 1.2; ctx.stroke(); } }
    ctx.fillStyle = col; ctx.textBaseline = 'middle';
    if (em) { const e2 = inlineGlyph(ctx, s, bx + (w - tw) / 2, y, size, col); ctx.fillText(e2.s, e2.x, y + 0.5); e2.draw(); } else { ctx.textAlign = 'center'; ctx.fillText(s, bx + w / 2, y + 0.5); }
    ctx.restore(); return { x: bx, y: by, w: w, h: h };
  }
  /* panou în canvas (afișaje, legende) — din materialul lumii curente */
  function panel(ctx, x, y, w, h, o) {
    o = o || {}; const lt = WLD.light && !o.dark, k = WLD.id, r = lt ? 3 : k === 'how' ? 6 : k === 'earth' ? 5 : 10; ctx.save();
    ctx.fillStyle = 'rgba(10,14,20,0.22)'; roundRectPath(ctx, x + 2, y + 4, w, h, r); ctx.fill();
    roundRectPath(ctx, x, y, w, h, r); ctx.fillStyle = lt ? '#fbf8ec' : o.dark ? (o.bg || '#0f201c') : k === 'how' ? 'rgba(18,38,58,0.94)' : k === 'earth' ? 'rgba(26,48,36,0.93)' : 'rgba(11,20,36,0.92)'; ctx.fill();
    ctx.strokeStyle = o.dark ? (o.border || '#1d332d') : lt ? '#1d332d' : k === 'how' ? 'rgba(255,255,255,0.28)' : k === 'earth' ? 'rgba(251,241,214,0.4)' : 'rgba(233,185,92,0.5)'; ctx.lineWidth = lt ? 1.4 : 1.2; ctx.stroke(); ctx.restore();
  }
  /* bară de progres / indicator rotunjit */
  function meter(ctx, x, y, w, h, v, color, o) {
    o = o || {}; ctx.save(); roundRectPath(ctx, x, y, w, h, h / 2); ctx.fillStyle = o.track || 'rgba(255,255,255,0.12)'; ctx.fill();
    const vv = clamp(v, 0, 1); if (vv > 0) { roundRectPath(ctx, x, y, Math.max(h, w * vv), h, h / 2); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, shade(color, -0.15)); g.addColorStop(1, shade(color, 0.25)); ctx.fillStyle = g; ctx.fill(); }
    ctx.restore();
  }

  /* ---------- particule ---------- */
  /* sistem simplu: const ps = Art.particles(); ps.emit({...}); ps.update(dt); ps.draw(ctx) */
  function particles(max) {
    const L = []; max = max || 600;
    return {
      list: L,
      emit: function (p) { if (L.length >= max) L.shift(); L.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, life: 1, age: 0, size: 3, grow: 0, color: '#ffffff', drag: 0.4, g: 0, glow: false, fade: true }, p)); },
      update: function (dt) { for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.age += dt; if (p.age >= p.life) { L.splice(i, 1); continue; } const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.size += p.grow * dt; } },
      draw: function (ctx) { ctx.save(); for (const p of L) { const k = p.age / p.life, a = p.fade ? (1 - k) * (k < 0.1 ? k / 0.1 : 1) : 1; if (p.glow) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(0.5, p.size)); g.addColorStop(0, rgba(p.color, a)); g.addColorStop(1, rgba(p.color, 0)); ctx.fillStyle = g; } else { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgba(p.color, a); } ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.3, p.size), 0, TAU); ctx.fill(); } ctx.restore(); },
      clear: function () { L.length = 0; }
    };
  }

  /* ---------- texturi pre-randate (cache) ---------- */
  const _tex = {};
  /* Art.cached(key, w, h, draw(ctx,w,h)) → canvas; desenează o singură dată ce e scump */
  function cached(key, w, h, draw) {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); const k = key + '|' + w + 'x' + h;
    if (!_tex[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); _tex[k] = c; }
    return _tex[k];
  }
  /* granulație fină peste scenă (dă aspect „pictat”) */
  function grain(ctx, W, H, a) {
    const tex = cached('grain', 160, 160, (c, w, h) => { const d = c.createImageData(w, h); let s = 99; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s & 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); });
    ctx.save(); ctx.globalAlpha = a === undefined ? 0.035 : a; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(tex, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  }

  /* ---------- stil unitar pe secțiuni (folosește-le în loc de culori alese local) ---------- */
  /* fundalul unei scene, după tipul ei:
     'space' = spațiu (Spațiul, vederi din cosmos) · 'body' = Corpul omenesc · 'lab' = obiecte tehnice în interior
     'day' = scenă în aer liber, ziua · 'dusk' = în aer liber, seara · 'night' = în aer liber, noaptea */
  const SCENE = {
    space: ['#101d38', '#070c18'], body: ['#dbe8dd', '#c0d5c8'], lab: ['#2a5680', '#1d3f61'],
    day: ['#4f9fc4', '#f4e3bd'], dusk: ['#3d3a6e', '#f2a06a'], night: ['#0f1a3c', '#2c3f6b']
  };
  const _sc = {};
  function scene(ctx, W, H, kind) {
    if (kind === 'lab') kind = WLD.id === 'earth' ? 'desk' : WLD.id === 'body' ? 'body' : kind;
    const st = window.Art.stageFor && MOD ? window.Art.stageFor(MOD, kind) : null, pn = st ? 0 : 0;
    const key = (st ? MOD + pn : '') + kind + Math.round(W) + 'x' + Math.round(H), D = Math.min(2, Math.max(1, ctx.getTransform().a || 1));
    if (_sc.key !== key) { _sc.key = key; const c = _sc.c || (_sc.c = document.createElement('canvas')); c.width = Math.max(1, Math.round(W * D)); c.height = Math.max(1, Math.round(H * D)); const x = c.getContext('2d'); x.scale(D, D); st ? window.Art.paintStage(st, x, W, H) : kind === 'space' && window.Art.REAL && window.Art.cerSpatiu && window.Art.cerSpatiu(x, W, H, MOD) || paintScene(x, W, H, kind); }
    ctx.drawImage(_sc.c, 0, 0, W, H);
  }
  function paintScene(ctx, W, H, kind) {
    const c = kind === 'desk' ? ['#2d5a4a', '#1f4337'] : SCENE[kind] || SCENE.lab;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (kind === 'day' || kind === 'dusk') { ctx.beginPath(); ctx.rect(0, 0, W, H); grainFill(ctx, 0, H, 0, -H * 0.15, { dark: 0.1, light: 0 }); }
    if (kind === 'lab') { /* covorul de tăiat: pătrățele, linii groase la 5, diviziuni pe margine */
      const q = 26; for (let i = 0; i * q < W; i++) { ctx.fillStyle = i % 5 ? 'rgba(222,236,200,0.07)' : 'rgba(222,236,200,0.16)'; ctx.fillRect(i * q, 0, 1, H); } for (let i = 0; i * q < H; i++) { ctx.fillStyle = i % 5 ? 'rgba(222,236,200,0.07)' : 'rgba(222,236,200,0.16)'; ctx.fillRect(0, i * q, W, 1); }
      ctx.strokeStyle = 'rgba(222,236,200,0.1)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(H * 1.73, 0); ctx.moveTo(0, H); ctx.lineTo(H, 0); ctx.stroke(); vignette(ctx, W, H, 0.22);
    }
    if (kind === 'body') { /* planșă de perete: hârtie cu pete fine și un chenar tipărit */
      ctx.beginPath(); ctx.rect(0, 0, W, H); grainFill(ctx, 0, -2, 0, H * 1.5, { dark: 0.1, light: 0 }); ctx.fillStyle = 'rgba(251,248,236,0.5)'; ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.5, W * 0.62, H * 0.6, 0, 0, TAU); ctx.filter = 'none'; const r = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.6); r.addColorStop(0, 'rgba(251,248,236,0.65)'); r.addColorStop(1, 'rgba(251,248,236,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
    }
    if (kind === 'space') { /* hartă cerească: cercuri de coordonate abia vizibile */
      ctx.strokeStyle = 'rgba(233,185,92,0.07)'; ctx.lineWidth = 1; const R = Math.hypot(W, H); for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.arc(W * 0.5, H * 1.5, R * i * 0.16, 0, TAU); ctx.stroke(); } for (let i = 0; i < 18; i++) { const a = -Math.PI * (i + 0.5) / 18; ctx.beginPath(); ctx.moveTo(W * 0.5 + Math.cos(a) * R * 0.16, H * 1.5 + Math.sin(a) * R * 0.16); ctx.lineTo(W * 0.5 + Math.cos(a) * R * 2, H * 1.5 + Math.sin(a) * R * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.rect(0, 0, W, H); grainFill(ctx, 0, H, 0, -H * 0.2, { dark: 0.28, light: 0 });
    }
    if (kind === 'desk') { ctx.strokeStyle = 'rgba(251,241,214,0.07)'; ctx.lineWidth = 1.4; for (let k = 0; k < 14; k++) { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = (40 + k * 62) * (1 + 0.28 * noise2(Math.cos(a) * 1.3 + 4, Math.sin(a) * 1.3 + k * 0.12)); const x = W * 0.72 + Math.cos(a) * r, y = H * 0.55 + Math.sin(a) * r * 0.8; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } vignette(ctx, W, H, 0.25); }
  }
  /* după încărcarea fonturilor, tot ce a fost desenat în avans se redesenează */
  const flush = () => { for (const k in _tex) delete _tex[k]; _sc.key = ''; };

  /* etichete: aceeași mărime și același fundal peste tot */
  const labelSize = (U) => fs(U, 0.04, 13);
  const LABEL_BG = 'rgba(10,15,35,0.82)';
  /* conturul unei forme: culoarea ei, mai închisă (nu negru) — și grosimea, proporțională cu ecranul */
  const ink = (color) => shade(color, -0.45);
  const lineW = (U) => Math.max(1, U * 0.006);

  /* chip mic: s = jumătatea distanței dintre ochi; mood: 'smile' | 'sleep' | 'wow' | 'strain' */
  function face(ctx, x, y, s, mood, ink, cheek) {
    if (REAL) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = ctx.strokeStyle = ink || '#2f2140'; ctx.lineWidth = 0.24; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bl = mood !== 'wow' && (performance.now() / 1000 + x * 0.013) % 4.6 < 0.14;
    for (const d of [-1, 1]) {
      ctx.beginPath();
      if (mood === 'sleep' || bl) { ctx.arc(d, -0.08, 0.32, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
      else if (mood === 'strain') { ctx.moveTo(d * 1.3, -0.34); ctx.lineTo(d * 0.78, 0); ctx.lineTo(d * 1.3, 0.3); ctx.stroke(); }
      else { ctx.ellipse(d, 0, 0.27, 0.38, 0, 0, TAU); ctx.fill(); ctx.save(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(d - 0.08, -0.14, 0.11, 0, TAU); ctx.fill(); ctx.restore(); }
      if (cheek) { ctx.save(); ctx.fillStyle = cheek; ctx.beginPath(); ctx.ellipse(d * 1.75, 0.55, 0.42, 0.27, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    }
    ctx.beginPath();
    if (mood === 'wow') { ctx.ellipse(0, 0.95, 0.34, 0.46, 0, 0, TAU); ctx.fill(); }
    else if (mood === 'strain') { ctx.moveTo(-0.5, 0.95); ctx.lineTo(-0.2, 0.75); ctx.lineTo(0.1, 0.98); ctx.lineTo(0.5, 0.78); ctx.stroke(); }
    else { ctx.arc(0, 0.38, 0.55, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke(); }
    ctx.restore();
  }
  /* rotocol de fum tăiat din hârtie: margine ondulată, contur de tuș și un cârlionț */
  function smoke(ctx, x, y, r, col, rot, ink) {
    const n = 7; ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, b = TAU / n; if (!i) ctx.moveTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); ctx.quadraticCurveTo(x + Math.cos(a + b / 2) * r * 1.32, y + Math.sin(a + b / 2) * r * 1.32, x + Math.cos(a + b) * r * 0.82, y + Math.sin(a + b) * r * 0.82); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill(); grainFill(ctx, x - r, y - r, x + r, y + r, { dark: 0.24, light: 0.24 });
    ctx.strokeStyle = ink || '#2f2140'; ctx.lineWidth = Math.max(1.2, Math.min(3, r * 0.08)); ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r * 0.42, rot, rot + 3.6); ctx.stroke();
  }
  /* galaxie spirală din hârtie, centrată în (0,0): discuri suprapuse, brațe-virgulă, miez cu chip (o.face) */
  function galaxy(c, R, cols, o) {
    o = o || {}; const ink = o.ink || '#2f2140', lw = Math.max(1, R * 0.018), n = o.arms || 4; c.lineJoin = c.lineCap = 'round';
    const wob = (r, k, am, ph) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, q = r * (1 + am * Math.sin(a * k + ph)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
    const arm = (a0, r0, r1, sw, w, col) => { const L = [], Q = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = a0 + u * sw, r = r0 + (r1 - r0) * Math.pow(u, 0.9), h = w * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)), 0.8); L.push([Math.cos(a) * (r + h), Math.sin(a) * (r + h)]); Q.push([Math.cos(a) * (r - h), Math.sin(a) * (r - h)]); } cut(c, L.concat(Q.reverse()), col, { box: [-R, -R, R, R], dark: 0.24, light: 0.3, line: ink, lw: lw, t: 0.4 }); };
    for (let i = 0; i < n; i++) arm(i / n * TAU + 0.5, R * 0.16, R * 0.95, 2.7, R * 0.15, cols[0]);
    for (let i = 0; i < n; i++) arm(i / n * TAU + 0.62, R * 0.16, R * 0.84, 2.5, R * 0.065, cols[1]);
    wob(R * 0.36, 9, 0.05, 0); c.fillStyle = cols[2]; c.fill(); grainFill(c, -R * 0.3, -R * 0.3, R * 0.3, R * 0.3, { dark: 0.24, light: 0.3 }); c.strokeStyle = ink; c.lineWidth = lw; c.stroke();
    wob(R * 0.25, 1, 0, 0); c.fillStyle = cols[3]; c.fill(); c.stroke();
    for (let i = 0; i < (o.dots === undefined ? 26 : o.dots); i++) { const a = i * 2.4, r = R * (0.42 + ((i * 37) % 53) / 100), x = Math.cos(a) * r, y = Math.sin(a) * r, s = R * (0.012 + (i % 3) * 0.007); c.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? s * 0.45 : s * 1.6, b = k * Math.PI / 4; c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } c.closePath(); c.fillStyle = '#fff8e6'; c.fill(); }
    if (o.face) face(c, 0, -R * 0.03, R * 0.085, o.face, ink, 'rgba(232,85,60,0.5)');
  }
  /* explozie tăiată din hârtie: stea cu n colțuri inegale */
  function burst(ctx, x, y, r, col, n, rot, ink, lw) {
    ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i / n * Math.PI, q = i % 2 ? r * 0.72 : r * (0.94 + 0.12 * Math.sin(i * 2.7)); ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    ctx.closePath(); if (col) { ctx.fillStyle = col; ctx.fill(); grainFill(ctx, x - r, y - r, x + r, y + r, { dark: 0.2, light: 0.26 }); } if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = lw || 2.4; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  /* fără contur de tuș: linia neagră din jurul unei forme pline devine o margine umbrită, ca la un obiect rotunjit, luminat din față */
  if (REAL) {
    const P = CanvasRenderingContext2D.prototype, bp = P.beginPath, fi = P.fill, st = P.stroke, dk = new Map();
    const inchis = (c) => { let v = dk.get(c); if (v === undefined) { const h = typeof c === 'string' && hex(c), m = typeof c === 'string' && !h && /rgba?\((\d+), ?(\d+), ?(\d+)(?:, ?([\d.]+))?/.exec(c), q = h || (m && (m[4] === undefined || +m[4] > 0.4) ? [+m[1], +m[2], +m[3]] : null); v = q ? 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2] < 84 : false; if (dk.size > 900) dk.clear(); dk.set(c, v); } return v; };
    P.beginPath = function () { this.__plin = 0; return bp.call(this); };
    P.fill = function () { this.__plin = arguments.length && typeof arguments[0] === 'object' ? 0 : 1; return fi.apply(this, arguments); };
    P.stroke = function () {
      if (arguments.length || !this.__plin || !inchis(this.strokeStyle)) return st.apply(this, arguments);
      const a = this.globalAlpha, w = this.lineWidth, c = this.strokeStyle; this.save(); this.clip(); this.lineJoin = 'round';
      for (const [k, q] of [[7, 0.07], [3.6, 0.1], [1.5, 0.2]]) { this.globalAlpha = a * q; this.lineWidth = w * k; st.call(this); }
      this.restore(); this.globalAlpha = a; this.lineWidth = w; this.strokeStyle = c;
    };
  }
  window.Art = { REAL, cut: cut, face: face, galaxy: galaxy, burst: burst, smoke: smoke, star: star, band: band,
    WORLDS, world, inkOf, grainFill, flush,
    SCENE, scene, labelSize, LABEL_BG, ink, lineW,
    TAU, C, clamp, lerp, ease, damp, spring, noise1, noise2, wobble,
    hex, rgba, mix, shade,
    backdrop, vignette, daySky, stars, cloud,
    glow, groundShadow, softShadow, sphere, volumeFill, cylinder, metalPlate,
    roundRectPath, smoothPath, blob, tube, pathSampler, arrow,
    FONT, fs, font, text, label, panel, meter,
    particles, cached, grain
  };
})();
