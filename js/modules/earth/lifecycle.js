/* Modul: Ciclul de viață — fluturele, broasca, găina */
(function () {
  const A = window.Art, TAU = Math.PI * 2, PI = Math.PI, clamp = A.clamp, lerp = A.lerp;
  const sh = (c, t) => window.Creatures.shade(c, t), rgba = (c, a) => window.Creatures.rgba(c, a);

  /* ==========================================================
     TRUSA DE DESEN (aceleași unelte ca în core/creatures.js)
     cadru local: 100 de unități; lumină de sus, contur mai închis
     ========================================================== */
  let LW = 1.5;
  function unit(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100); LW = clamp(110 / s, 0.7, 2.2); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
  function path(ctx, pts, closed, tension) { ctx.beginPath(); A.smoothPath(ctx, pts, closed !== false, tension); }
  function bb(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return [x0, y0, x1, y1]; }
  function gloss(ctx, x, y, rx, ry, a) { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore(); }
  function paint(ctx, col, y0, y1, o) {
    o = o || {}; const g = ctx.createLinearGradient(0, y0, 0, y1);
    if (o.grad) o.grad.forEach((c, i) => g.addColorStop(i / (o.grad.length - 1), c));
    else { g.addColorStop(0, sh(col, o.hi === undefined ? 0.28 : o.hi)); g.addColorStop(0.55, col); g.addColorStop(1, sh(col, -(o.lo === undefined ? 0.36 : o.lo))); }
    ctx.fillStyle = g; ctx.fill();
    if (o.belly) { ctx.save(); ctx.clip(); const h = y1 - y0, b = ctx.createLinearGradient(0, y1 - h * 0.45, 0, y1); b.addColorStop(0, rgba(o.belly, 0)); b.addColorStop(1, rgba(o.belly, 0.85)); ctx.fillStyle = b; ctx.fillRect(-300, y0 - 10, 600, h + 20); ctx.restore(); }
    if (o.line !== false) { ctx.strokeStyle = o.stroke || sh(col, -0.5); ctx.lineWidth = LW * (o.lw || 1); ctx.stroke(); }
    if (o.sheen) { ctx.save(); ctx.clip(); const s = o.sheen; gloss(ctx, s[0], s[1], s[2], s[3], s[4] === undefined ? 0.16 : s[4]); ctx.restore(); }
  }
  function shape(ctx, pts, col, o) { o = o || {}; path(ctx, pts, o.closed, o.tension); const b = bb(pts); if (o.sheen === true) o = Object.assign({}, o, { sheen: [lerp(b[0], b[2], 0.4), lerp(b[1], b[3], 0.28), (b[2] - b[0]) * 0.33, (b[3] - b[1]) * 0.22, 0.16] }); paint(ctx, col, b[1], b[3], o); return b; }
  function taper(pts, w0, w1) {
    const n = pts.length, L = [], R = [], wf = typeof w0 === 'function' ? w0 : (u) => lerp(w0, w1, u);
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = wf(i / (n - 1)) / 2; L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
    return L.concat(R.reverse());
  }
  function stroke2(ctx, pts, w, col, o) { o = o || {}; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); A.smoothPath(ctx, pts, false); if (o.line !== false) { ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = w + LW * 1.6; ctx.stroke(); } ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.restore(); }
  function eye(ctx, x, y, r, t, o) {
    o = o || {}; const per = o.period || 5.3, bl = o.noBlink ? 1 : (((t + (o.seed || 0) * 1.7) % per + per) % per) < 0.12 ? 0.15 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, bl);
    if (o.iris) { const g = ctx.createRadialGradient(0, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, sh(o.iris, 0.25)); g.addColorStop(1, sh(o.iris, -0.35)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0806'; ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, TAU); ctx.fill(); }
    else { const g = ctx.createRadialGradient(0, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, '#3a2a20'); g.addColorStop(1, '#0e0a08'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(20,12,8,0.6)'; ctx.lineWidth = Math.max(LW * 0.6, r * 0.18); ctx.beginPath(); ctx.arc(0, 0, r * 1.02, PI * 1.08, PI * 1.92); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.32, Math.max(r * 0.22, 0.35), 0, TAU); ctx.fill(); ctx.restore();
  }
  function clipDraw(ctx, pts, fn, tension) { ctx.save(); path(ctx, pts, true, tension); ctx.clip(); fn(); ctx.restore(); }
  const ell = (ctx, x, y, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); };
  const dot = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const seg = (ctx, a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); };
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  function straw(ctx, x0, y0, w, h, n, seed) { const cols = ['#ecd592', '#c79a48', '#9a7430', '#dcbc6c']; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = x0 + rnd(i, seed) * w, y = y0 + rnd(i, seed + 1) * h, a = (rnd(i, seed + 2) - 0.5) * 1.5, l = 12 + rnd(i, seed + 3) * 16; ctx.strokeStyle = cols[i % 4]; ctx.lineWidth = 1.4 + rnd(i, seed + 4) * 1.3; seg(ctx, x - Math.cos(a) * l, y - Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.5); } }
  /* toate vietățile: core/fauna.js */
  const Z = (k, o) => (ctx, t) => window.Fauna[k](ctx, 0, 0, 100, t, Object.assign({ lw: LW * 1.25 }, o));
  const lilypad = (ctx, x, y, r) => window.Fauna.lilypad(ctx, x, y, 100, 0, { r: r, lw: LW * 1.25 });
  /* imaginea modelată 3D, centrată în (0, 0), w unități lățime; fără ea, desenul vechi */
  const O3 = (n, w, y, old, ay) => (ctx, t, big) => { if (!(A.obImg && A.obImg(n))) return old(ctx, t, big); ctx.save(); if (n === 'crisalida') { ctx.translate(0, -50); ctx.rotate(Math.sin(t * 1.3) * 0.015); ctx.translate(0, 50); } A.ob(ctx, n, 0, y, w, 0, { ay: ay === undefined ? 0.5 : ay }); ctx.restore(); };
  const DRAWS = {
    butterfly: [O3('ou_frunza', 112, 0, Z('leafeggs')), O3('omida', 116, 0, Z('caterpillar')), O3('crisalida', 130, -6, Z('chrysalis')), Z('butterfly')],
    frog: [O3('icre', 96, 0, Z('spawn')), Z('tadpole', { st: 1 }), Z('tadpole', { st: 2 }), Z('tadpole', { st: 3 }), (ctx, t) => { lilypad(ctx, 0, 34, 74); window.Fauna.frog(ctx, 0, 38, 92, t, { lw: LW * 1.25 }); }],
    chicken: [Z('nest'), Z('hatch'), Z('chick'), Z('hen')]
  };
  /* fundalul unui medalion */
  const MED = { butterfly: ['#eaf5fb', '#cfe8c6'], frog: ['#bfe4ee', '#6fb6cc'], chicken: ['#f7f0dc', '#e6d3a4'] };

  /* fundalurile pentru vederea mare (pictate o singură dată) */
  function sceneBig(kind, w, h) {
    if (A.REAL && A.obImg) { A.obImg('gard'); }
    return A.cached('lifecycle-big-' + kind + (A.obImg && A.obImg('gard') ? '3' : ''), w, h, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, A.SCENE.day[0]); sky.addColorStop(1, A.SCENE.day[1]);
      if (kind === 'butterfly') {
        c.fillStyle = sky; c.fillRect(0, 0, w, h);
        if (A.REAL && A.land) { const k = w / 560; A.land(c, 0, w, h * 0.72, k, 120, { kind: 'wild', shift: 300, pal: 'primavara' }); A.field(c, 0, w, h * 0.72 - 1, h, k * 1.3, 0, {}); return; }
        const hill = (y0, amp, col, sd) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y0 - amp * (0.5 + 0.5 * A.noise1(x * 0.006 + sd))); c.lineTo(w, h); c.closePath(); c.fillStyle = col; c.fill(); };
        hill(h * 0.6, h * 0.1, '#a9cbb4', 2); hill(h * 0.72, h * 0.08, '#8fc07a', 7);
        const g = c.createLinearGradient(0, h * 0.72, 0, h); g.addColorStop(0, '#7fb964'); g.addColorStop(1, '#4f9442'); c.fillStyle = g; c.fillRect(0, h * 0.76, w, h * 0.24);
        c.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = rnd(i, 1) * w, y = h * (0.78 + rnd(i, 2) * 0.22), l = h * (0.03 + rnd(i, 3) * 0.05); c.strokeStyle = i % 2 ? 'rgba(60,120,50,0.5)' : 'rgba(170,215,120,0.55)'; c.lineWidth = w * 0.006; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.2, y - l * 0.6, x + (rnd(i, 4) - 0.5) * l, y - l); c.stroke(); }
      } else if (kind === 'frog') {
        const wl = h * 0.3;
        c.fillStyle = sky; c.fillRect(0, 0, w, wl);
        c.fillStyle = '#8fc07a'; c.beginPath(); c.moveTo(0, wl); for (let x = 0; x <= w; x += 8) c.lineTo(x, wl - h * 0.07 - h * 0.03 * A.noise1(x * 0.01 + 3)); c.lineTo(w, wl); c.fill();
        c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = rnd(i, 5) * w, l = h * (0.08 + rnd(i, 6) * 0.1); c.strokeStyle = i % 2 ? '#5d9a4a' : '#4a8440'; c.lineWidth = w * 0.008; c.beginPath(); c.moveTo(x, wl); c.quadraticCurveTo(x + 4, wl - l * 0.5, x + (rnd(i, 7) - 0.5) * 16, wl - l); c.stroke(); }
        const g = c.createLinearGradient(0, wl, 0, h); g.addColorStop(0, '#8ccfd6'); g.addColorStop(0.5, '#4f9fb2'); g.addColorStop(1, '#2d7388'); c.fillStyle = g; c.fillRect(0, wl, w, h - wl);
        c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(0, wl - 1, w, 2.5);
        c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const x = rnd(i, 8) * w, y = wl + 5 + rnd(i, 9) * 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + rnd(i, 10) * 30, y); c.stroke(); }
        /* fundul bălții */
        c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * 0.9 - h * 0.03 * A.noise1(x * 0.012 + 9)); c.lineTo(w, h); c.closePath(); const m = c.createLinearGradient(0, h * 0.86, 0, h); m.addColorStop(0, '#7a6a46'); m.addColorStop(1, '#4e4228'); c.fillStyle = m; c.fill();
        for (let i = 0; i < 14; i++) A.sphere(c, rnd(i, 11) * w, h * (0.925 + rnd(i, 12) * 0.06), 3 + rnd(i, 13) * 5, ['#8f8674', '#a39a84', '#6f6858'][i % 3], { rim: false });
        for (let i = 0; i < 5; i++) { const x = w * (0.06 + i * 0.22 + rnd(i, 14) * 0.06), top = h * (0.5 + rnd(i, 15) * 0.2); c.strokeStyle = i % 2 ? 'rgba(60,130,70,0.75)' : 'rgba(50,110,64,0.75)'; c.lineWidth = w * 0.012; c.beginPath(); c.moveTo(x, h * 0.92); c.bezierCurveTo(x - 14, h * 0.8, x + 14, h * 0.66, x - 4, top); c.stroke(); }
      } else {
        c.fillStyle = sky; c.fillRect(0, 0, w, h);
        if (A.REAL && A.obImg && A.obImg('gard')) { const k = w / 560; A.land(c, 0, w, h * 0.5, k, 500, { kind: 'sat', shift: 300, pal: 'primavara' }); A.field(c, 0, w, h * 0.5 - 1, h, k * 1.3, 0, {}); for (let x = -w * 0.1; x < w; x += w * 0.5) A.ob(c, 'gard', x, h * 0.6, w * 0.5, 0, { ax: 0 }); c.save(); c.translate(0, h * 0.02); c.scale(w / 380, w / 380); straw(c, 60, h * 0.70 * 380 / w, 260, h * 0.18 * 380 / w, 110, 21); c.restore(); return; }
        c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * 0.5 - h * 0.05 * A.noise1(x * 0.006 + 4)); c.lineTo(w, h); c.closePath(); c.fillStyle = '#9cc77c'; c.fill();
        /* gard de lemn */
        const fy = h * 0.4; for (const yy of [fy + h * 0.05, fy + h * 0.13]) { const g = c.createLinearGradient(0, yy, 0, yy + h * 0.028); g.addColorStop(0, '#c59a64'); g.addColorStop(1, '#8f6a3c'); c.fillStyle = g; c.fillRect(0, yy, w, h * 0.028); c.strokeStyle = '#6a4a26'; c.lineWidth = 1; c.strokeRect(-2, yy, w + 4, h * 0.028); }
        for (let x = w * 0.08; x < w; x += w * 0.21) { const g = c.createLinearGradient(x, 0, x + w * 0.045, 0); g.addColorStop(0, '#d1a66e'); g.addColorStop(1, '#94703f'); c.fillStyle = g; c.beginPath(); c.moveTo(x, h * 0.62); c.lineTo(x, fy + 6); c.lineTo(x + w * 0.0225, fy - 4); c.lineTo(x + w * 0.045, fy + 6); c.lineTo(x + w * 0.045, h * 0.62); c.closePath(); c.fill(); c.strokeStyle = '#6a4a26'; c.lineWidth = 1; c.stroke(); }
        const g = c.createLinearGradient(0, h * 0.58, 0, h); g.addColorStop(0, '#d9c08a'); g.addColorStop(1, '#b3935a'); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * 0.6 - h * 0.012 * A.noise1(x * 0.02)); c.lineTo(w, h); c.closePath(); c.fillStyle = g; c.fill();
        c.save(); c.scale(w / 380, w / 380); straw(c, 0, h * 0.63 * 380 / w, 380, h * 0.37 * 380 / w, 80, 21); c.restore();
        for (let i = 0; i < 20; i++) { c.fillStyle = 'rgba(120,90,40,0.35)'; c.beginPath(); c.arc(rnd(i, 31) * w, h * (0.64 + rnd(i, 32) * 0.34), 1.5 + rnd(i, 33) * 2, 0, TAU); c.fill(); }
      }
    });
  }

  const CYC = {
    butterfly: { n: '🦋 Fluturele', bg: 'day', st: [['Oul', 'Fluturele depune <b>ouă</b> mititele pe o frunză, exact pe planta pe care o va mânca omida.'], ['Omida', 'Din ou iese o <b>omidă</b>. Ea mănâncă frunze toată ziua și crește foarte repede: își schimbă pielea de mai multe ori!'], ['Crisalida', 'Omida se agață de o crenguță și își face o „cutiuță”: <b>crisalida</b>. Înăuntru, ea se transformă complet.'], ['Fluturele', 'După câteva săptămâni, din crisalidă iese un <b>fluture</b>! Își usucă aripile și zboară după nectarul florilor. Apoi depune ouă și ciclul începe din nou.']] },
    frog: { n: '🐸 Broasca', bg: 'day', st: [['Ouăle', 'Broasca depune în apă sute de <b>ouă</b> moi, ca o gelatină, numite icre.'], ['Mormolocul', 'Din ou iese un <b>mormoloc</b>: are coadă, trăiește doar în apă și respiră prin branhii, ca un pește.'], ['Picioarele', 'Mormolocului îi cresc mai întâi <b>picioarele din spate</b>, apoi pe cele din față.'], ['Broscuța', 'Coada se micșorează până dispare, iar broscuța începe să respire aer și iese pe mal.'], ['Broasca', 'Broasca adultă trăiește și pe uscat, și în apă. Prinde insecte cu limba ei lungă și lipicioasă!']] },
    chicken: { n: '🐔 Găina', bg: 'day', st: [['Oul', 'Găina depune un <b>ou</b> și stă pe el ca să-l țină cald, cam 3 săptămâni.'], ['Puișorul', 'Puiul sparge coaja cu un dințișor special de pe cioc și iese din ou: <b>pip-pip</b>!'], ['Puiul', 'Puiul crește, îi cad pufulețul galben și îi cresc pene adevărate.'], ['Găina', 'După câteva luni se face <b>găină</b> (sau cocoș) și poate face și ea ouă.']] }
  };
  defineModule({
    id: 'lifecycle', title: 'Ciclul de viață', sub: 'Cum se transformă fluturele, broasca și găina',
    start: function (api) {
      const ctx = api.ctx; let ck = 'butterfly', si = 0, st = 0, auto = true;
      const r = api.row(''), bs = {};
      for (const k in CYC) bs[k] = api.button(r, CYC[k].n, () => set(k));
      const r2 = api.row('');
      api.button(r2, '◀', () => go(si - 1)); api.button(r2, 'Următorul ▶', () => go(si + 1));
      const ab = api.button(r2, '⏯ Automat', () => { auto = !auto; ab.classList.toggle('on', auto); }); ab.classList.add('on');
      const grow = {};
      function set(k) { ck = k; for (const q in bs) bs[q].classList.toggle('on', q === k); go(0); }
      function go(i) { const n = CYC[ck].st.length; si = (i + n) % n; st = 0; const s = CYC[ck].st[si]; api.say('<b>' + (si + 1) + '. ' + s[0] + '.</b> ' + s[1]); }
      /* un stadiu desenat în cadrul de 100 de unități, centrat în (x, y) */
      function stage(k, i, x, y, s, t, big) { unit(ctx, x, y, s); DRAWS[k][i](ctx, t + i * 1.7, big); ctx.restore(); }
      set('butterfly');
      return {
        frame: function (dt, t) {
          st += dt; if (auto && st > 5) go(si + 1);
          A.scene(ctx, api.W, api.H, 'day');
          const v = window.Fit(api, 1000, 600); ctx.save(); v.apply(ctx);
          const c = CYC[ck], n = c.st.length, cx = 285, cy = 292, R = 196, ls = Math.max(15, A.labelSize(api.unit) / v.k);
          /* cercul ciclului, cu săgeți între stadii */
          ctx.strokeStyle = '#b3653a'; ctx.lineWidth = 4; ctx.setLineDash([2, 10]); ctx.lineCap = 'round';
          for (let i = 0; i < n; i++) {
            const gap = 74 / R, a0 = -PI / 2 + i / n * TAU + gap, a1 = -PI / 2 + (i + 1) / n * TAU - gap;
            ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.stroke();
            const hx = cx + Math.cos(a1) * R, hy = cy + Math.sin(a1) * R; ctx.save(); ctx.translate(hx, hy); ctx.rotate(a1 + PI / 2); ctx.fillStyle = '#b3653a'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-7, -10); ctx.lineTo(-3, 0); ctx.lineTo(-7, 10); ctx.closePath(); ctx.fill(); ctx.restore();
          }
          ctx.setLineDash([]);
          for (let i = 0; i < n; i++) {
            const a = -PI / 2 + i / n * TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, on = i === si, key = ck + i;
            grow[key] = A.damp(grow[key] === undefined ? 0 : grow[key], on ? 1 : 0, 9, dt); const g = grow[key], rr = 55 + 13 * g;
            ctx.fillStyle = 'rgba(20,40,70,0.16)'; ctx.beginPath(); ctx.arc(x, y + 4, rr + 2, 0, TAU); ctx.fill();
            const bg = ctx.createLinearGradient(0, y - rr, 0, y + rr); bg.addColorStop(0, MED[ck][0]); bg.addColorStop(1, MED[ck][1]); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
            ctx.save(); ctx.beginPath(); ctx.arc(x, y, rr - 1, 0, TAU); ctx.clip(); stage(ck, i, x, y + (ck === 'butterfly' && i === 2 ? rr * 0.3 : ck === 'chicken' ? -rr * 0.06 : 0), rr * (ck === 'chicken' && i === 3 ? 0.86 : 1.02), t, false); ctx.restore();
            ctx.strokeStyle = A.mix('#6a5a3a', '#e08a1e', g); ctx.lineWidth = 3 + 3 * g; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke();
            const below = Math.sin(a) > -0.3;
            A.label(ctx, (i + 1) + '. ' + c.st[i][0], x, below ? y + rr + ls * 1.05 : y - rr - ls * 1.05, { size: ls * (0.9 + 0.1 * g), bg: A.LABEL_BG, color: on ? '#ffe08a' : '#ffffff' });
          }
          A.text(ctx, c.n.replace(/^\S+\s/, ''), cx, cy, { size: Math.max(26, ls * 1.3), weight: 800, color: '#3a4a2a', halo: false });
          /* stadiul curent, mare */
          const px = 590, py = 60, pw = 385, ph = 430, dpr = Math.min(2, (api.DPR || 1)) * Math.max(1, Math.min(2, v.k * 1.4));
          ctx.fillStyle = 'rgba(20,40,70,0.2)'; A.roundRectPath(ctx, px + 2, py + 6, pw, ph, 30); ctx.fill();
          ctx.save(); A.roundRectPath(ctx, px, py, pw, ph, 30); ctx.clip();
          ctx.drawImage(sceneBig(ck, Math.round(pw * dpr), Math.round(ph * dpr)), px, py, pw, ph);
          const fr = ck === 'frog', mx = px + pw / 2;
          let sy = py + ph * 0.5, ss = 215;
          if (ck === 'butterfly') { sy = py + ph * (si === 2 ? 0.44 : si === 3 ? 0.4 : 0.5); if (si === 3) { window.Creatures.draw('flower', ctx, mx - 6, py + ph + 6, 250, t, { color: '#f08ab4', seed: 2 }); ss = 185; } }
          else if (fr) { sy = py + ph * (si === 4 ? 0.215 : 0.6); ss = si === 4 ? 150 : 205; lilypad2(ctx, px + pw * 0.8, py + ph * 0.3, 46); if (si !== 4) lilypad2(ctx, px + pw * 0.22, py + ph * 0.3, 54); }
          else { sy = py + ph * 0.66; ss = si === 3 ? 215 : 195; }
          ctx.globalAlpha = Math.min(1, st * 4); stage(ck, si, mx, sy, ss, t, true); ctx.globalAlpha = 1;
          ctx.restore();
          ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 2; A.roundRectPath(ctx, px, py, pw, ph, 4); ctx.stroke();
          A.label(ctx, (si + 1) + '. ' + c.st[si][0], mx, py + ph + ls * 1.5, { size: ls * 1.25, bg: A.LABEL_BG, color: '#ffe08a' });
          ctx.restore();
        }
      };
      function lilypad2(c, x, y, rx) { unit(c, x, y, 100); lilypad(c, 0, 0, rx); c.restore(); }
    }
  });
})();
