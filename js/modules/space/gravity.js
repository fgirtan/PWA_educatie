/* MODUL: LABORATOR DE GRAVITAȚIE — lansează planete și vezi orbitele */
defineModule({
  id: 'gravity',
  ownZoom: true,                          // are zoomul lui (cadrul comun nu adaugă altul)
  title: 'Laborator de gravitație',
  sub: 'Pune planete pe orbită în jurul unei stele',
  start: function (api) {
    const ctx = api.ctx, TAU = Math.PI * 2;
    let strength = 1, objs = [], aim = null, orbits = 0, fell = 0, lost = 0, flash = 0;
    /* zoom: o „cameră” peste desen. Fizica rămâne în coordonatele de la zoom 1 (centrate pe stea). */
    const ZMIN = 0.25, ZMAX = 4;
    let zoom = 1, zt = 1, pinch = null, pinched = false;
    const toWorld = (x, y) => [api.cx + (x - api.cx) / zoom, api.cy + (y - api.cy) / zoom];
    const zlog = (z) => (Math.log(z) - Math.log(ZMIN)) / (Math.log(ZMAX) - Math.log(ZMIN));   // 0..1 pentru glisor
    const zexp = (v) => Math.exp(Math.log(ZMIN) + v * (Math.log(ZMAX) - Math.log(ZMIN)));
    let zsl = null;
    const setZoom = (z) => { zt = Math.max(ZMIN, Math.min(ZMAX, z)); if (zsl) zsl.set(zlog(zt)); };
    const COLS = ['#7fd1ff', '#ffb36b', '#b7ff8a', '#ff8fb8', '#d8b4ff', '#ffe27a'];
    const GM = () => Math.pow(2 * Math.PI / 6, 2) * Math.pow(api.unit * 0.55, 3) * strength;   // pe raza R0 orbita durează 6 s
    const r1 = api.row('');
    api.slider(r1, { label: 'Masa stelei', min: 0.25, max: 4, step: 0.01, value: 1, fmt: (v) => (v < 1.2 ? 'cât Soarele ×' : 'de ') + v.toFixed(2), onInput: (v) => { strength = v; } });
    api.button(r1, '🧹 Curăță', () => { objs = []; });
    const r2 = api.row('');
    api.button(r2, '−', () => setZoom(zt / 1.5), { cls: 'zoom-btn' });
    zsl = api.slider(r2, { label: 'Zoom', min: 0, max: 1, step: 0.001, value: zlog(1), fmt: (v) => '×' + (zexp(v) < 1 ? zexp(v).toFixed(2) : zexp(v).toFixed(1)), onInput: (v) => { zt = zexp(v); } });
    api.button(r2, '+', () => setZoom(zt * 1.5), { cls: 'zoom-btn' });
    api.button(r2, '⟲ Zoom normal', () => setZoom(1));
    api.button(r1, '🪐 Sistem gata făcut', () => { objs = []; [0.3, 0.5, 0.75, 1.0].forEach((k, i) => { const r = api.unit * k; objs.push(mk(api.cx + r, api.cy, 0, -Math.sqrt(GM() / r), COLS[i])); }); });
    function mk(x, y, vx, vy, col) {
      return { x: x, y: y, vx: vx, vy: vy, col: col, tr: [], ang: 0, last: Math.atan2(y - api.cy, x - api.cx), done: 0,
        sz: 0.8 + Math.random() * 0.5, ring: Math.random() < 0.22, band: Math.random() < 0.5, seed: Math.random() * 50 };
    }
    api.say('<b>Atinge</b> ca să pui o planetă pe orbită circulară. <b>Trage</b> ca să-i dai viteza și direcția ta. Ce se întâmplă dacă e prea lentă? Dar prea rapidă?', 9000);
    api.pointer({
      down: (sx, sy) => { if (pinch) return; pinched = false; const [x, y] = toWorld(sx, sy); aim = { x0: x, y0: y, x1: x, y1: y }; },
      move: (sx, sy) => { if (aim && !pinch) { const [x, y] = toWorld(sx, sy); aim.x1 = x; aim.y1 = y; } },
      up: (sx, sy) => {
        if (!aim || pinched) { aim = null; return; }
        const [x, y] = toWorld(sx, sy);
        const col = COLS[Math.floor(Math.random() * COLS.length)], dx = x - aim.x0, dy = y - aim.y0;
        if (Math.hypot(dx, dy) * zoom < 12) {
          const ddx = aim.x0 - api.cx, ddy = aim.y0 - api.cy, r = Math.hypot(ddx, ddy) || 1, v = Math.sqrt(GM() / r);
          objs.push(mk(aim.x0, aim.y0, -ddy / r * v, ddx / r * v, col));
        } else objs.push(mk(aim.x0, aim.y0, dx * 1.2, dy * 1.2, col));
        if (objs.length > 40) objs.shift();
        aim = null;
      }
    });

    /* rotița mouse-ului și ciupitul cu două degete */
    const cv = api.canvas;
    const onWheel = (e) => { e.preventDefault(); setZoom(zt * Math.exp(-e.deltaY * 0.0015)); };
    const tdist = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    const onTS = (e) => { if (e.touches.length === 2) { pinch = { d0: tdist(e), z0: zt }; pinched = true; aim = null; e.preventDefault(); } };
    const onTM = (e) => { if (pinch && e.touches.length === 2) { setZoom(pinch.z0 * tdist(e) / pinch.d0); e.preventDefault(); } };
    const onTE = (e) => { if (e.touches.length < 2) pinch = null; };
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('touchstart', onTS, { passive: false });
    cv.addEventListener('touchmove', onTM, { passive: false });
    cv.addEventListener('touchend', onTE); cv.addEventListener('touchcancel', onTE);
    api.onCleanup(() => { cv.removeEventListener('wheel', onWheel); cv.removeEventListener('touchstart', onTS); cv.removeEventListener('touchmove', onTM); cv.removeEventListener('touchend', onTE); cv.removeEventListener('touchcancel', onTE); });

    /* ---------- fundal pre-randat: cer adânc cu nebuloase discrete ---------- */
    /* fundal curat: gradient blând + câteva stele fixe, discrete */
    function background() {
      return Art.cached('grav-bg-space', api.W, api.H, (c, w, h) => {
        Art.scene(c, w, h, 'space');
        let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const n = Math.round(w * h / 9000);
        for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(225,232,255,' + (0.25 + rnd() * 0.4).toFixed(2) + ')'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 0.5 + rnd() * 0.9, 0, TAU); c.fill(); }
      });
    }
    /* ---------- scântei când o planetă cade în stea ---------- */
    const sparks = [];
    function burst(x, y) {
      for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, v = 30 + Math.random() * 80; sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 0.5 + Math.random() * 0.7 }); }
      if (sparks.length > 400) sparks.splice(0, sparks.length - 400);
    }

    const pr = (o) => Math.max(api.unit * 0.036 * o.sz + 4, 5 / zoom);     // raza desenată (minim ~4 px pe ecran la orice zoom)

    function drawTrail(o) {
      const n = o.tr.length / 2; if (n < 3) return;
      const chunks = 14, per = Math.ceil(n / chunks), base = pr(o);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let c = 0; c < chunks; c++) {
        const i0 = c * per, i1 = Math.min(n - 1, (c + 1) * per); if (i1 <= i0) continue;
        const k = (c + 1) / chunks;
        ctx.strokeStyle = Art.rgba(o.col, 0.04 + 0.5 * k * k);
        ctx.lineWidth = (0.8 + base * 0.7 * k) / Math.sqrt(zoom);   // pe ecran: puțin mai groasă la zoom in, mai subțire la zoom out
        ctx.beginPath(); ctx.moveTo(o.tr[i0 * 2], o.tr[i0 * 2 + 1]);
        for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(o.tr[i * 2], o.tr[i * 2 + 1]);
        ctx.stroke();
      }
    }
    const PLAN = {mercury: [123, 124, 125], venus: [149, 78, 14], mars: [138, 97, 54], jupiter: [152, 147, 140], uranus: [45, 138, 167], neptune: [45, 101, 172], luna: [110, 110, 106]};
    const inel = (o, r) => { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(0.45); for (const [q, w, c] of [[1.55, 0.2, 'rgba(206,188,152,0.55)'], [1.8, 0.22, 'rgba(232,216,180,0.85)'], [2.12, 0.16, 'rgba(214,198,164,0.7)']]) { ctx.strokeStyle = c; ctx.lineWidth = r * w * 0.55; ctx.beginPath(); ctx.ellipse(0, 0, r * q, r * q * 0.3, 0, 0, Math.PI); ctx.stroke(); } ctx.restore(); };
    function drawPlanet(o, cx, cy) {
      const r = pr(o), dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy) || 1;
      const lx = -dx / d * 0.45, ly = -dy / d * 0.45;      // lumina vine dinspre stea
      if (o.ring) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(0.45); ctx.strokeStyle = Art.rgba(Art.shade(o.col, 0.3), 0.55); ctx.lineWidth = r * 0.28; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.55, 0, Math.PI, TAU); ctx.stroke(); ctx.restore(); }
      /* fotografii ale planetelor adevărate, luminate dinspre stea; planeta se alege după culoarea urmei */
      if (Art.REAL && Art.obImg) {
        if (!o.pl) { const c = Art.hex(o.col) || [150, 150, 150], n = (q) => { const m = Math.hypot(q[0], q[1], q[2]) || 1; return q.map((v) => v / m); }, a = n(c); let b = 9; for (const k in PLAN) { const e = n(PLAN[k]), d2 = Math.hypot(a[0] - e[0], a[1] - e[1], a[2] - e[2]); if (d2 < b) { b = d2; o.pl = k; } } if (o.ring) o.pl = 'saturn'; }
        if (Art.obImg(o.pl)) {
          ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(0.3); Art.ob(ctx, o.pl, 0, 0, r * 2, r * 2, { ay: 0.5 }); ctx.restore();
          const g = ctx.createLinearGradient(o.x - dx / d * r, o.y - dy / d * r, o.x + dx / d * r, o.y + dy / d * r); g.addColorStop(0, 'rgba(255,240,214,0.16)'); g.addColorStop(0.36, 'rgba(6,8,18,0.05)'); g.addColorStop(0.62, 'rgba(4,6,14,0.72)'); g.addColorStop(1, 'rgba(3,4,10,0.95)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, r * 1.012, 0, TAU); ctx.fill();
          if (o.ring) inel(o, r); return;
        }
      }
      Art.sphere(ctx, o.x, o.y, r, o.col, { lx: lx, ly: ly, rimColor: o.col });
      /* fiecare planetă are fața ei: dungi, continente, cratere sau gheață la poli */
      ctx.save(); ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, TAU); ctx.clip(); ctx.translate(o.x, o.y); ctx.rotate(0.3); ctx.scale(r, r);
      const kind = o.ring ? 0 : Math.floor(o.seed) % 4, dk = Art.shade(o.col, -0.3), lt = Art.shade(o.col, 0.45);
      if (kind === 0) { ctx.lineWidth = 0.17; [[-0.5, lt], [-0.12, dk], [0.3, lt], [0.62, dk]].forEach(([y, c]) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(-1.1, y); ctx.quadraticCurveTo(0, y + 0.22, 1.1, y); ctx.stroke(); }); }
      else if (kind === 1) { ctx.fillStyle = dk; for (const q of [[[-0.7, -0.5], [-0.1, -0.7], [0.1, -0.3], [-0.3, 0.0], [-0.7, -0.1]], [[0.3, 0.0], [0.8, -0.2], [0.9, 0.4], [0.4, 0.5]], [[-0.5, 0.4], [-0.1, 0.35], [0.0, 0.75], [-0.4, 0.8]]]) { ctx.beginPath(); Art.smoothPath(ctx, q, true); ctx.fill(); } }
      else if (kind === 2) { for (const [x, y, q] of [[-0.3, -0.3, 0.26], [0.35, 0.1, 0.18], [-0.2, 0.45, 0.16], [0.3, -0.55, 0.12]]) { ctx.fillStyle = dk; ctx.beginPath(); ctx.arc(x, y, q, 0, TAU); ctx.fill(); ctx.fillStyle = lt; ctx.beginPath(); ctx.arc(x + q * 0.25, y + q * 0.3, q * 0.7, 0, TAU); ctx.fill(); } }
      else { ctx.fillStyle = '#fffdf2'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(0, sd * 0.98, 0.72, 0.38, 0, 0, TAU); ctx.fill(); } ctx.strokeStyle = dk; ctx.lineWidth = 0.13; ctx.beginPath(); ctx.moveTo(-1, 0.1); ctx.bezierCurveTo(-0.4, -0.25, 0.3, 0.4, 1, 0); ctx.stroke(); }
      ctx.restore();
      /* umbra nopții: jumătatea opusă stelei */
      ctx.save(); ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, TAU); ctx.clip();
      ctx.fillStyle = 'rgba(14,8,44,0.5)'; ctx.beginPath(); ctx.arc(o.x, o.y, r * 1.2, 0, TAU); ctx.arc(o.x - dx / d * r * 0.55, o.y - dy / d * r * 0.55, r * 1.02, 0, TAU, true); ctx.fill(); ctx.restore();
      if (o.ring) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(0.45); ctx.strokeStyle = Art.rgba(Art.shade(o.col, 0.35), 0.75); ctx.lineWidth = r * 0.28; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.55, 0, 0, Math.PI); ctx.stroke(); ctx.restore(); }
    }
    function drawStar(cx, cy, R, t) {
      /* lumina stelei (reținută) + coroana: un singur strat moale */
      Art.glow(ctx, cx, cy, R * 3.4, '#ffb347', 0.3 + flash * 0.2);
      if (Art.REAL && Art.vg && Art.vg('x_stea') && Art.vg('x_corona')) { Art.star(ctx, cx, cy, R, t, ['#fff0b8', '#ffc95a', '#ff9a3c', '#e8642c'], { len: 0.55 }); return; }
      if (Art.REAL && Art.ob && Art.ob(ctx, 'sun', cx, cy, R * 2.5, R * 2.5, { ay: 0.5, rot: t * 0.03 })) return;
      /* coroana: două rânduri de flăcări tăiate din hârtie, care se rotesc invers */
      for (const [n, q, col, sp] of [[14, 1.62, '#e8642c', 0.05], [11, 1.38, '#ffa63d', -0.07]]) {
        ctx.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t * sp, b = TAU / n, h = R * q * (1 + 0.07 * Math.sin(i * 2.4 + t * 1.2)); const p = (k, e) => [cx + Math.cos(a + b * k) * e, cy + Math.sin(a + b * k) * e], p0 = p(-0.5, R * 0.98), p1 = p(0.12, h), p2 = p(0.5, R * 0.98), c1 = p(-0.2, R * 1.16), c2 = p(0.2, R * 1.12); i ? ctx.lineTo(p0[0], p0[1]) : ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(c1[0], c1[1], p1[0], p1[1]); ctx.quadraticCurveTo(c2[0], c2[1], p2[0], p2[1]); }
        ctx.closePath(); ctx.fillStyle = col; ctx.fill(); Art.grainFill(ctx, cx - R, cy - R * 1.4, cx + R, cy + R * 1.4, { dark: 0.22, light: 0.3 });
      }
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = '#ffd65a'; ctx.fill(); Art.grainFill(ctx, cx - R, cy - R, cx + R * 0.9, cy + R, { dark: 0.16, light: 0.5 });
      ctx.fillStyle = '#ffb340'; for (const [a, d2, q] of [[0.4, 0.5, 0.17], [2.5, 0.45, 0.12], [4.3, 0.55, 0.2], [5.4, 0.2, 0.09]]) { ctx.beginPath(); ctx.arc(cx + Math.cos(a + t * 0.05) * R * d2, cy + Math.sin(a + t * 0.05) * R * d2, R * q, 0, TAU); ctx.fill(); }
    }
    /* câmpul gravitațional, sugerat discret: inele care „curg” spre stea */
    function drawField(cx, cy) {
      const U = api.unit;
      ctx.save(); ctx.lineWidth = 1 / zoom;
      for (let i = 1; i <= 5; i++) {
        const r = U * 0.22 * i * i * 0.45 + U * 0.12;
        ctx.strokeStyle = 'rgba(150,175,235,' + (0.07 * Math.min(1.5, strength) * (1 - i / 6)).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }

    function frame(dt, t) {
      const g = GM(), cx = api.cx, cy = api.cy, sub = 6, h = dt / sub, R = api.unit * 0.085 * (0.7 + 0.3 * strength);
      for (let s = 0; s < sub; s++) for (const o of objs) {
        if (o.dead) continue;
        const dx = o.x - cx, dy = o.y - cy, r = Math.hypot(dx, dy);
        if (r < R) { o.dead = 1; fell++; flash = 1; burst(o.x, o.y); api.say('💥 A căzut în stea! Viteza nu a fost suficientă ca să rămână pe orbită.', 4000); continue; }
        const a = g / (r * r + 25);
        o.vx -= a * dx / r * h; o.vy -= a * dy / r * h; o.x += o.vx * h; o.y += o.vy * h;
      }
      for (const o of objs) {
        if (o.dead) continue;
        const an = Math.atan2(o.y - cy, o.x - cx); let d = an - o.last; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283;
        o.ang += d; o.last = an;
        if (Math.abs(o.ang) >= (o.done + 1) * 6.283) { o.done++; orbits++; api.say('🎉 <b>Orbită completă!</b> Planeta s-a întors de unde a plecat.', 3500); }
        o.tr.push(o.x, o.y); if (o.tr.length > 700) o.tr.splice(0, 2);
        if (Math.hypot(o.x - cx, o.y - cy) > api.unit * 9) { o.dead = 2; lost++; api.say('🚀 A scăpat în spațiu! Viteza ei a depășit <b>viteza de evadare</b>.', 4000); }
      }
      objs = objs.filter((o) => !o.dead);
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.age += dt; if (p.age > p.life) { sparks.splice(i, 1); continue; } p.vx *= 0.96; p.vy *= 0.96; p.x += p.vx * dt; p.y += p.vy * dt; }

      zoom = Art.damp(zoom, zt, 10, dt); if (Math.abs(zoom - zt) < 1e-4) zoom = zt;
      ctx.drawImage(background(), 0, 0, api.W, api.H);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);   // camera
      drawField(cx, cy);
      /* cercul orbitei circulare de referință */
      ctx.save(); ctx.strokeStyle = 'rgba(200,220,255,0.13)'; ctx.lineWidth = 1.2 / zoom; ctx.setLineDash([3 / zoom, 9 / zoom]); ctx.beginPath(); ctx.arc(cx, cy, api.unit * 0.55, 0, TAU); ctx.stroke(); ctx.restore();

      ctx.save();
      for (const o of objs) drawTrail(o);
      ctx.restore();
      drawStar(cx, cy, R, t);
      for (const o of objs) drawPlanet(o, cx, cy);

      if (sparks.length) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (const p of sparks) { const a = 1 - p.age / p.life; ctx.strokeStyle = 'rgba(255,' + Math.round(160 + 80 * a) + ',90,' + a.toFixed(2) + ')'; ctx.lineWidth = (1 + 2 * a) / zoom; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); ctx.stroke(); }
        ctx.restore();
      }
      flash = Math.max(0, flash - dt * 2);

      if (aim) {
        const len = Math.hypot(aim.x1 - aim.x0, aim.y1 - aim.y0);
        ctx.fillStyle = '#7dffb0'; ctx.beginPath(); ctx.arc(aim.x0, aim.y0, 4 / zoom, 0, TAU); ctx.fill();
        if (len * zoom > 12) Art.arrow(ctx, aim.x0, aim.y0, aim.x1, aim.y1, { color: 'rgba(125,255,176,0.9)', width: 3 / zoom, dash: [8 / zoom, 6 / zoom] });
      }
      ctx.restore();   // camera
      const fz = Art.labelSize(api.unit);
      Art.label(ctx, 'Orbite complete: ' + orbits, api.freeW - 14, 80, { size: fz, bg: Art.LABEL_BG, align: 'right', color: '#ffe8a8' });
      Art.label(ctx, 'Căzute: ' + fell + ' · Scăpate: ' + lost, api.freeW - 14, 80 + fz * 2.1, { size: fz, bg: Art.LABEL_BG, align: 'right' });
    }
    return { frame: frame };
  }
});
