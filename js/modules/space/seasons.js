/* Modul: Ziua și noaptea · Anotimpurile */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp, D2R = Math.PI / 180;
  /* continentele, din „pete” [longitudine, latitudine, rază în grade] */
  const LAND = [
    [10, 50, 9], [25, 52, 8], [0, 45, 6], [15, 42, 5], [30, 60, 8], [20, 64, 6], [40, 48, 7],
    [20, 5, 14], [15, 20, 13], [8, 23, 8, 1], [28, 24, 7, 1], [45, 24, 5, 1], [30, -5, 11], [25, -20, 9], [0, 10, 8], [35, 12, 8], [20, -30, 6], [45, 5, 5], [47, -19, 3],
    [60, 50, 14], [90, 55, 15], [110, 40, 12], [80, 25, 9], [100, 20, 7], [120, 60, 12], [140, 65, 9], [50, 30, 8], [105, 10, 5], [137, 36, 4], [78, 15, 6], [115, -2, 5], [140, -5, 4],
    [-100, 45, 14], [-90, 35, 9], [-110, 60, 12], [-80, 52, 8], [-102, 25, 6], [-150, 62, 7], [-75, 40, 5], [-88, 15, 4], [-120, 40, 7],
    [-60, -10, 13], [-55, -25, 9], [-66, -40, 6], [-70, 0, 8], [-70, -50, 4], [-45, -8, 6],
    [134, -25, 11], [146, -32, 6], [-42, 72, 8], [0, -85, 14], [90, -80, 12], [180, -82, 12], [-90, -80, 12], [172, -42, 3]
  ];
  const RO = [25, 46];
  /* globul pictat: harta lumii (WorldMap) înfășurată pe sferă, pixel cu pixel */
  let MAP = null; const _gl = {}, FOTO = {};
  /* fotografiile NASA (zi / luminile nopții), încărcate la prima folosire */
  function foto(n, w, h) {
    if (!A.REAL) return null; const f = FOTO[n]; if (f) return f.m; const q = FOTO[n] = { m: null }, i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, w, h); if (n === 'noapte') { x.globalCompositeOperation = 'color-dodge'; x.globalAlpha = 0.5; x.drawImage(i, 0, 0, w, h); } q.m = { w, h, d: new Uint32Array(x.getImageData(0, 0, w, h).data.buffer) }; for (const k in _gl) delete _gl[k]; }; i.src = 'documentar/p/' + n + '.webp'; return null;
  }
  function mapData() {
    const fz = foto('zi', 1440, 720); if (fz) return fz; if (MAP || !window.WorldMap) return MAP; const M = window.WorldMap, c = document.createElement('canvas'), w = 900, h = 450; c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#2f7fb4'; x.fillRect(0, 0, w, h); x.fillStyle = '#eef4f6'; x.fillRect(0, 0, w, 9); x.fillRect(0, h - 26, w, 26);
    const y0 = 5 / 180 * h, hh = 170 / 180 * h; x.drawImage(M.ocean(1, true), 0, y0, w, hh); x.drawImage(M.land(1), 0, y0, w, hh); MAP = { w, h, d: new Uint32Array(x.getImageData(0, 0, w, h).data.buffer) }; return MAP;
  }
  A.earthMap = mapData;                       // folosit și de straturi / Pământul în timp
  function globeTex(ctx, R, rot, noapte) {
    if (R < 6) return false; const m = noapte ? foto('noapte', 1440, 720) : mapData(); if (!m) return false;
    const T = ctx.getTransform(), n = Math.round(Math.min(460, Math.max(24, R * 2 * Math.hypot(T.a, T.b))) / 12) * 12;
    const ky = n + (noapte ? 'n' : ''); let G = _gl[ky]; if (!G) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), img = x.createImageData(n, n), row = new Int32Array(n * n), lon = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, v = 1 - (j + 0.5) / n * 2, q = Math.sqrt(Math.min(1, u * u + v * v)), k = q > 0.999 ? 0.999 / q : 1, a = u * k, b = v * k, z = Math.sqrt(Math.max(0, 1 - a * a - b * b)); row[j * n + i] = Math.min(m.h - 1, Math.floor((0.5 - Math.asin(b) / Math.PI) * m.h)) * m.w; lon[j * n + i] = (Math.atan2(a, z) / TAU + 1.5) * m.w; }
      G = _gl[ky] = { c, x, img, px: new Uint32Array(img.data.buffer), row, lon, at: NaN }; }
    const sh = ((-rot / 360 * m.w) % m.w + m.w) % m.w;
    if (Math.abs(sh - G.at) > 0.2 || G.at !== G.at) { G.at = sh; const { px, row, lon } = G, d = m.d, w = m.w; for (let i = 0; i < px.length; i++) px[i] = d[row[i] + ((lon[i] + sh) | 0) % w]; G.x.putImageData(G.img, 0, 0); }
    ctx.drawImage(G.c, -R, -R, R * 2, R * 2); if (noapte) return true; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); A.grainFill(ctx, -R, -R, R, R, { dark: 0.22, light: 0.16 }); return true;
  }
  /* desenează globul: lumina vine din direcția (sx, sy) (vector pe ecran spre Soare) */
  function globe(ctx, gx, gy, R, rot, sun, tilt, opts) {
    opts = opts || {};
    ctx.save(); ctx.translate(gx, gy);
    if (!opts.d3) { const sg = ctx.createRadialGradient(sun[0] * R * 0.4, sun[1] * R * 0.4, R * 0.1, 0, 0, R); sg.addColorStop(0, '#3a8ee0'); sg.addColorStop(1, '#14508f'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); }
    ctx.rotate(tilt || 0);
    if (!opts.d3) {
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
    if (!globeTex(ctx, R, rot)) for (const [lo, la, r, dz] of LAND) {
      const L = (lo + rot) * D2R, B = la * D2R, z = Math.cos(B) * Math.cos(L);
      if (z < -0.25) continue;
      const x = Math.cos(B) * Math.sin(L) * R, y = -Math.sin(B) * R, rr = r * D2R * R;
      ctx.fillStyle = Math.abs(la) > 66 ? '#eef4fa' : dz ? '#d9b46a' : '#4f9a45';
      ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, rr * Math.max(0.05, Math.cos(L))), Math.max(0.5, rr * Math.max(0.12, Math.cos(B))), 0, 0, TAU); ctx.fill();
    }
    else opts = Object.assign({}, opts, { pole: false });
    if (opts.pole) { ctx.fillStyle = '#eef4fa'; ctx.beginPath(); ctx.ellipse(0, -R, R * 0.5, R * 0.16, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, R, R * 0.55, R * 0.16, 0, 0, TAU); ctx.fill(); }
    /* noaptea: partea dinspre umbră */
    const c = Math.cos(-(tilt || 0)), s = Math.sin(-(tilt || 0)), dx = sun[0] * c - sun[1] * s, dy = sun[0] * s + sun[1] * c;
    const g = ctx.createLinearGradient(dx * R, dy * R, -dx * R, -dy * R);
    g.addColorStop(0, 'rgba(4,8,30,0)'); g.addColorStop(0.45, 'rgba(4,8,30,0)'); g.addColorStop(0.56, 'rgba(4,8,30,0.72)'); g.addColorStop(1, 'rgba(4,8,30,0.8)');
    ctx.fillStyle = g; ctx.fillRect(-R, -R, R * 2, R * 2);
    if (A.REAL && R > 30) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R * 1.5, Math.atan2(-dy, -dx) - 1.35, Math.atan2(-dy, -dx) + 1.35); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; globeTex(ctx, R, rot, true); ctx.restore(); }
    else if (opts.lights) for (const [lo, la] of LAND) { const L = (lo + rot) * D2R, B = la * D2R; if (Math.cos(B) * Math.cos(L) < 0.1 || Math.abs(la) > 62) continue; const x = Math.cos(B) * Math.sin(L) * R, y = -Math.sin(B) * R; if ((x * dx + y * dy) / R > -0.15) continue; ctx.fillStyle = 'rgba(255,214,120,0.85)'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + ((k * 37 + lo) % 7 - 3) * R * 0.012, y + ((k * 53 + la) % 5 - 2) * R * 0.012, Math.max(1, R * 0.009), 0, TAU); ctx.fill(); } }
    ctx.restore();
    const at = ctx.createRadialGradient(0, 0, R * 0.92, 0, 0, R * 1.08); at.addColorStop(0, 'rgba(120,190,255,0)'); at.addColorStop(0.5, 'rgba(120,190,255,0.35)'); at.addColorStop(1, 'rgba(120,190,255,0)');
    ctx.fillStyle = at; ctx.beginPath(); ctx.arc(0, 0, R * 1.08, 0, TAU); ctx.fill();
    }
    if (opts.axis) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(0, -R * 1.35); ctx.lineTo(0, R * 1.35); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#fff'; ctx.font = A.font(Math.max(10, R * 0.16)); ctx.textAlign = 'center'; ctx.fillText('N', 0, -R * 1.42); }
    if (opts.marker) {
      const L = (RO[0] + rot) * D2R, B = RO[1] * D2R, z = Math.cos(B) * Math.cos(L);
      if (z > 0) { const x = Math.cos(B) * Math.sin(L) * R, y = -Math.sin(B) * R; ctx.fillStyle = '#ff4d6d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, Math.max(4, R * 0.045), 0, TAU); ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
  }
  window.EarthGlobe = globe;

  function sunDisk(ctx, x, y, r, t) { A.glow(ctx, x, y, r * 3, '#ffcc55', 0.45); A.star(ctx, x, y, r, t || 0, ['#ffd65a', '#ffb340', '#ffa63d', '#e8642c'], { len: 0.7, face: true }); }
  function cadru(ctx, x, y, w, h) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); }
  /* mic peisaj „la noi acasă” */
  function homeScene(ctx, x, y, w, h, o) {
    A.mat(ctx, x, y, w, h); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const sk = o.skyTop, g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, sk[0]); g.addColorStop(1, sk[1]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const gy = y + h * 0.78;
    if (o.stars) { ctx.fillStyle = 'rgba(255,255,255,' + o.stars + ')'; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(x + ((i * 73) % 97) / 97 * w, y + ((i * 41) % 61) / 61 * h * 0.6, 1.1, 0, TAU); ctx.fill(); } }
    if (o.sunAlt !== undefined && o.sunAlt > -8) { const sx = x + w * (o.sunX === undefined ? 0.5 : o.sunX), sy = gy - (o.sunAlt / 90) * h * 0.95; sunDisk(ctx, sx, sy, h * 0.07); }
    if (o.moon) { ctx.fillStyle = '#f4f1dc'; ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.22, h * 0.06, 0, TAU); ctx.fill(); ctx.fillStyle = o.skyTop[0]; ctx.beginPath(); ctx.arc(x + w * 0.78 + h * 0.03, y + h * 0.2, h * 0.055, 0, TAU); ctx.fill(); }
    A.land(ctx, x, x + w, gy + 2, h / 330, 0, { kind: 'sat', shift: 700, pal: o.snow ? 'iarna' : o.night ? 'furtuna' : o.tree === 'autumn' ? 'toamna' : o.tree === 'spring' ? 'primavara' : 'vara' }); ctx.fillStyle = o.ground; ctx.beginPath(); ctx.rect(x, gy, w, h); ctx.fill(); A.grainFill(ctx, 0, gy, 0, y + h * 1.1, { dark: 0.3, light: 0.14 });
    /* casa */
    const hx = x + w * 0.2, hw = w * 0.22, hh = h * 0.2;
    ctx.fillStyle = '#ffe3ae'; ctx.fillRect(hx, gy - hh, hw, hh); A.cut(ctx, [[hx - hw * 0.12, gy - hh], [hx + hw / 2, gy - hh * 1.75], [hx + hw * 1.12, gy - hh]], '#d9573a', { t: 0, line: '#7a2a22', lw: 1.4 });
    window.Fig.win(ctx, hx + hw * 0.12, gy - hh * 0.8, hw * 0.36, hh * 0.5, { lit: o.night ? 1 : 0, t: o.t || 0, who: o.night ? null : { age: 'child' }, shirt: '#4a9a58' }); ctx.fillStyle = '#2f8f98'; ctx.fillRect(hx + hw * 0.66, gy - hh * 0.62, hw * 0.24, hh * 0.62);
    if (o.snow) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(hx - hw * 0.12, gy - hh); ctx.lineTo(hx + hw / 2, gy - hh - hh * 0.75); ctx.lineTo(hx + hw * 1.12, gy - hh); ctx.lineTo(hx + hw / 2, gy - hh - hh * 0.55); ctx.fill(); }
    /* copacul */
    if (o.tree) { const tx = x + w * 0.68, th = h * 0.42; ctx.strokeStyle = '#6a4a2e'; ctx.lineWidth = Math.max(3, w * 0.025); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, gy); ctx.lineTo(tx, gy - th * 0.55); ctx.moveTo(tx, gy - th * 0.4); ctx.lineTo(tx - w * 0.06, gy - th * 0.72); ctx.moveTo(tx, gy - th * 0.45); ctx.lineTo(tx + w * 0.07, gy - th * 0.75); ctx.stroke();
      if (o.tree !== 'bare') { const cols = { summer: ['#3f9a3c', '#58b04a'], autumn: ['#e08a2a', '#c8562a'], spring: ['#7cc56a', '#ffb3cf'] }[o.tree]; for (let i = 0; i < 9; i++) { ctx.fillStyle = cols[i % 2]; ctx.beginPath(); ctx.arc(tx + Math.cos(i * 2.4) * w * 0.07, gy - th * 0.78 + Math.sin(i * 2.4) * h * 0.08, w * 0.055, 0, TAU); ctx.fill(); } }
      if (o.tree === 'autumn') for (let i = 0; i < 6; i++) { const ft = (o.t * 0.25 + i / 6) % 1; ctx.fillStyle = i % 2 ? '#e08a2a' : '#c8562a'; ctx.beginPath(); ctx.ellipse(tx + Math.sin(ft * 9 + i) * w * 0.08, gy - th * 0.7 + ft * th * 0.7, 3, 2, ft * 6, 0, TAU); ctx.fill(); }
    }
    if (o.snow) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 30; i++) { const ft = (o.t * 0.15 + i * 0.137) % 1; ctx.beginPath(); ctx.arc(x + ((i * 61) % 100) / 100 * w + Math.sin(o.t + i) * 4, y + ft * h * 0.8, 1.6, 0, TAU); ctx.fill(); } }
    if (o.dim) { ctx.fillStyle = 'rgba(5,10,40,' + o.dim + ')'; ctx.fillRect(x, y, w, h); }
    ctx.restore();
  }

  defineModule({
    id: 'seasons', title: 'Ziua, noaptea și anotimpurile', sub: 'Pământul se învârte și e puțin aplecat',
    start: function (api) {
      let ctx = api.ctx, d3 = false; const G = api.scena('cer'); const cer = (dt, l) => { d3 = G.desen(dt, (c) => { c.pune(l); return { pas: 0, plan: c.plan }; }); return d3 && !G.ok; }; let mode = 'day', rot = -40, spd = 1, month = 5.7, play = true;
      const bs = {}, rm = api.row('');
      [['day', '🌗 Ziua și noaptea'], ['year', '🍂 Anotimpurile']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rd = api.row(''), ry = api.row('');
      api.slider(rd, { label: 'Cât de repede se învârte', min: 0, max: 3, step: 0.1, value: spd, fmt: (v) => v === 0 ? 'oprit' : '×' + v.toFixed(1), onInput: (v) => { spd = v; } });
      const MN = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
      const ms = api.slider(ry, { label: 'Luna', min: 0, max: 11.99, step: 0.01, value: month, fmt: (v) => MN[Math.floor(v)], onInput: (v) => { month = v; play = false; pb.classList.remove('on'); } });
      const pb = api.button(ry, '▶ Mergi în jurul Soarelui', () => { play = !play; pb.classList.toggle('on', play); }); pb.classList.add('on');
      const T = {
        day: 'Pământul se învârte ca un titirez: o tură completă durează <b>o zi (24 de ore)</b>. Partea întoarsă spre Soare are <b>zi</b>, partea cealaltă are <b>noapte</b>. Punctul roșu e România: urmărește-l cum trece din zi în noapte!',
        year: 'Pământul face un drum în jurul Soarelui într-un <b>an</b>. El e puțin <b>aplecat</b>. Vara, partea noastră e aplecată spre Soare: Soarele urcă sus pe cer și zilele sunt lungi și calde. Iarna e aplecată în cealaltă parte: Soarele stă jos și e frig.'
      };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rd.style.display = m === 'day' ? '' : 'none'; ry.style.display = m === 'year' ? '' : 'none'; api.say(T[m]); api.layout(); }
      const padL = () => 8;

      function drawDay(dt, t) {
        rot += dt * spd * 14;
        if (G.nu) { A.scene(ctx, api.W, api.H, 'space'); A.stars(ctx, api.W, api.H, t); }
        const U = api.unit, W = api.freeW, wide = W > 640;
        const R = wide ? Math.min(U * 0.78, W * 0.24) : Math.min(U * 0.55, W * 0.3, (api.H - 124) * 0.34), gx = wide ? padL() + (W - padL()) * 0.45 : W * 0.56, gy = wide ? api.cy : R + 34;
        const lr0 = ((RO[0] + rot) % 360 + 540) % 360 - 180, hr0 = ((12 + (lr0 + 90) / 15) % 24 + 24) % 24, bw0 = wide ? Math.min(240, W * 0.26) : Math.min(200, W * 0.5, api.H * 0.36), bh0 = bw0 * 0.62, bx0 = wide ? W - bw0 - 16 : W / 2 - bw0 / 2, by0 = wide ? gy - bh0 / 2 : gy + R + 80, tw0 = clamp((hr0 < 12 ? hr0 - 5 : 19 - hr0) / 2, 0, 1), al0 = hr0 > 6 && hr0 < 18 ? Math.sin((hr0 - 6) / 12 * Math.PI) * 60 : -20;
        if (cer(dt, [{ t: 'soare', x: padL() - R * 0.2, y: gy, r: R * 0.5 }, { t: 'pamant', x: gx, y: gy, r: R, rot: rot, sun: [-1, 0, 0.1] },
          { t: 'casa', x: bx0 + bw0 / 2, y: by0 + bh0 / 2, w: bw0, h: bh0, zi: tw0, cald: clamp(4 * tw0 * (1 - tw0), 0, 1), se: 'summer', alt: al0, sx: clamp((hr0 - 6) / 12, 0, 1) * 0.8 + 0.1, sy: 0.78 - al0 / 90 * 0.95, sr: 0.07 }])) return;
        if (!d3) sunDisk(ctx, padL() - R * 0.2, gy, R * 0.45, t);
        for (let i = 0; i < 6; i++) { const yy = gy + (i - 2.5) * R * 0.32, ph = (t * 0.6 + i * 0.17) % 1; A.arrow(ctx, padL() + R * 0.35, yy, padL() + R * 0.35 + (gx - R - padL() - R * 0.45) * (0.4 + ph * 0.6), yy, { color: 'rgba(255,220,120,' + (0.25 + 0.3 * (1 - ph)) + ')', width: 2 }); }
        globe(ctx, gx, gy, R, rot, [-1, 0], 0, { lights: true, marker: true, d3: d3 });
        A.text(ctx, 'ZI', gx - R * 0.55, gy - R - 18, { size: A.fs(U, 0.05, 13), color: '#ffe08a' });
        A.text(ctx, 'NOAPTE', gx + R * 0.55, gy - R - 18, { size: A.fs(U, 0.05, 13), color: '#a9c4ff' });
        A.arrow(ctx, gx - R * 0.5, gy + R + 16, gx + R * 0.5, gy + R + 16, { color: 'rgba(255,255,255,0.6)', width: 2.5, bend: -0.12 });
        A.text(ctx, 'se învârte așa', gx, gy + R + 34, { size: A.fs(U, 0.035, 11), color: 'rgba(255,255,255,0.75)' });
        /* ora în România */
        let lr = ((RO[0] + rot) % 360 + 540) % 360 - 180; const hour = ((12 + (lr + 90) / 15) % 24 + 24) % 24;
        const day = hour > 6 && hour < 18, alt = Math.sin((hour - 6) / 12 * Math.PI) * 60;
        const bw = wide ? Math.min(240, W * 0.26) : Math.min(200, W * 0.5, api.H * 0.36), bh = bw * 0.62, bx = wide ? W - bw - 16 : W / 2 - bw / 2, by = wide ? gy - bh / 2 : gy + R + 80;
        const tw = clamp((hour < 12 ? hour - 5 : 19 - hour) / 2, 0, 1);
        if (d3) cadru(ctx, bx, by, bw, bh); else homeScene(ctx, bx, by, bw, bh, { skyTop: [A.mix('#0b1433', '#3f8fe0', tw), A.mix('#1c2650', hour < 12 ? '#ffc58a' : '#ffb07a', tw * (1 - tw) * 3.5 > 1 ? 1 : tw)], ground: A.mix('#1d3a1d', '#5aa84a', tw), sunAlt: day ? alt : -20, sunX: clamp((hour - 6) / 12, 0, 1) * 0.8 + 0.1, stars: 1 - tw, night: tw < 0.5, tree: 'summer', moon: tw < 0.3, t: t });
        const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60 / 10) * 10;
        A.label(ctx, 'În România e ora ' + hh + ':' + String(mm).padStart(2, '0') + (day ? ' · zi' : ' · noapte'), bx + bw / 2, by - 18, { size: A.labelSize(U) });
      }

      function drawYear(dt, t) {
        if (play) { month = (month + dt * 0.5) % 12; ms.set(month); }
        if (G.nu) { A.scene(ctx, api.W, api.H, 'space'); A.stars(ctx, api.W, api.H, t); }
        const U = api.unit, W = api.freeW, wide = W > 700;
        const bwW = Math.min(250, W * 0.27), avail = W - bwW - 32 - padL() - 70;
        const rx = wide ? Math.min(avail / 2, U * 1.25) : W * 0.36, ry = rx * 0.34;
        const ox = wide ? padL() + 50 + rx : W / 2, oy = wide ? api.cy : api.cy - U * 0.28;
        {
          const an = (month - 11.7) / 12 * TAU, ex = ox + Math.cos(an) * rx, ey = oy - Math.sin(an) * ry, er = Math.max(18, U * 0.2), dc = -23.44 * Math.cos((month + 0.3) / 12 * TAU), alt = 44 + dc, bw = wide ? Math.min(250, W * 0.27) : Math.min(260, W * 0.62, api.freeH * 0.5), bh = bw * 0.68, bx = wide ? W - bw - 16 : W / 2 - bw / 2, by = wide ? api.cy - bh / 2 : Math.min(oy + ry + U * 0.32, api.cy + api.freeH / 2 - bh - 28);
          const se = month < 2 || month >= 11 ? 'winter' : month < 5 ? 'spring' : month < 8 ? 'summer' : 'autumn';
          if (cer(dt, [{ t: 'soare', x: ox, y: oy, r: U * 0.17 }, { t: 'pamant', x: ex, y: ey, z: -Math.sin(an) * U * 0.4, r: er, rot: t * 40, tilt: 23.4 * D2R, sun: [-Math.cos(an), -Math.sin(an) * 0.34, Math.sin(an) * 0.4] },
            { t: 'casa', x: bx + bw / 2, y: by + bh / 2, z: er * 1.5, w: bw, h: bh, zi: 1, cald: 0, se: se, alt: alt, sx: 0.5, sy: 0.78 - alt / 90 * 0.95, sr: 0.07 }])) return;
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.ellipse(ox, oy, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        /* decembrie dreapta, martie în spate, iunie stânga, septembrie în față */
        const ang = (m) => (m - 11.7) / 12 * TAU;
        const pos = (m) => [ox + Math.cos(ang(m)) * rx, oy - Math.sin(ang(m)) * ry];
        [[11.7, 'decembrie ❄️'], [2.7, 'martie 🌷'], [5.7, 'iunie ☀️'], [8.7, 'septembrie 🍂']].forEach(([m, s]) => { const p = pos(m); if (!wide && m === 8.7) { A.text(ctx, s, ox - rx * 0.66, oy + ry + 8, { size: A.fs(U, 0.034, 11), color: 'rgba(255,255,255,0.65)' }); return; } A.text(ctx, s, p[0] + (p[0] > ox + 2 ? 1 : p[0] < ox - 2 ? -1 : 0) * 18, p[1] + (p[1] > oy + 2 ? 34 : p[1] < oy - 2 ? -30 : 0), { size: A.fs(U, 0.034, 11), color: 'rgba(255,255,255,0.65)' }); });
        const p = pos(month), behind = p[1] < oy, er = Math.max(18, U * 0.2);
        const drawE = () => { const dx = ox - p[0], dy = oy - p[1], d = Math.hypot(dx, dy) || 1; globe(ctx, p[0], p[1], er, t * 40, [dx / d, dy / d], 23.4 * D2R, { axis: true, d3: d3 }); };
        if (behind) drawE();
        if (!d3) sunDisk(ctx, ox, oy, U * 0.16, t);
        if (!behind) drawE();
        /* în România */
        const decl = -23.44 * Math.cos((month + 0.3) / 12 * TAU), noon = 90 - 46 + decl, dayLen = 12 + 3.6 * Math.sin((month - 2.7) / 12 * TAU);
        const se = month < 2 || month >= 11 ? 'winter' : month < 5 ? 'spring' : month < 8 ? 'summer' : 'autumn';
        const NAME = { winter: 'Iarnă', spring: 'Primăvară', summer: 'Vară', autumn: 'Toamnă' };
        const bw = wide ? Math.min(250, W * 0.27) : Math.min(260, W * 0.62, api.freeH * 0.5), bh = bw * 0.68, bx = wide ? W - bw - 16 : W / 2 - bw / 2, by = wide ? api.cy - bh / 2 : Math.min(oy + ry + U * 0.32, api.cy + api.freeH / 2 - bh - 28);
        if (d3) cadru(ctx, bx, by, bw, bh); else homeScene(ctx, bx, by, bw, bh, { skyTop: ['#3f8fe0', se === 'winter' ? '#dfe9f2' : '#cfe9ff'], ground: { winter: '#f2f6fa', spring: '#7cc56a', summer: '#5aa84a', autumn: '#b7a04a' }[se], sunAlt: noon, tree: { winter: 'bare', spring: 'spring', summer: 'summer', autumn: 'autumn' }[se], snow: se === 'winter', t: t });
        ctx.strokeStyle = 'rgba(255,230,140,0.7)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(bx + bw * 0.5, by + bh * 0.78); ctx.lineTo(bx + bw * 0.5, by + bh * 0.78 - noon / 90 * bh * 0.95); ctx.stroke(); ctx.setLineDash([]);
        A.label(ctx, 'La noi: ' + NAME[se], bx + bw / 2, by - 18, { size: A.labelSize(U) });
        A.text(ctx, 'Soarele la prânz: ' + Math.round(noon) + '° · ziua: ' + Math.round(dayLen) + ' ore', bx + bw / 2, by + bh + 16, { size: A.fs(U, 0.034, 11), color: '#ffe9a8' });
      }
      setMode('day');
      return { frame: function (dt, t) { if (mode === 'day') drawDay(dt, t); else drawYear(dt, t); } };
    }
  });
})();
