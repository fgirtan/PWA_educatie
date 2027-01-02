/* Modul: Dinozaurii — mărimi, meteoritul, fosilele */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  /* speciile vin din biblioteca Dino (js/core/dinos.js), desenate la scară */
  const CATS = { world: ['trex', 'spinosaurus', 'allosaurus', 'carnotaurus', 'dilophosaurus', 'velociraptor', 'bambiraptor', 'oviraptor', 'brachiosaurus', 'stegosaurus', 'triceratops', 'ankylosaurus', 'pteranodon'], sea: ['ichthyosaurus', 'plesiosaurus', 'mosasaurus', 'megalodon'], ro: ['magyarosaurus', 'paludititan', 'telmatosaurus', 'zalmoxes', 'transylvanosaurus', 'struthiosaurus', 'balaur', 'elopteryx', 'hatzegopteryx', 'albadraco', 'iguanodon_ro'] };
  const DIET = { c: '🥩 carnivor', h: '🌿 ierbivor', o: '🥚 omnivor', p: '🐟 pește' };
  const DINO = [].concat(CATS.world, CATS.sea, CATS.ro).map((k) => { const s = window.Dino.SPECIES[k]; return { k: k, s: s, n: s.n, e: s.plan === 'marine' ? '🌊' : s.plan === 'ptero' ? '🪽' : s.ro ? '📍' : '🦖', h: s.plan === 'ptero' && s.kind === 'fly' ? s.top : s.top, L: s.plan === 'ptero' ? s.span : s.L, w: s.w, f: DIET[s.diet], p: s.p, where: s.where, t: s.t, cat: s.ro ? 'ro' : s.plan === 'marine' ? 'sea' : 'world' }; });

  const BONE = '#f2ead6', ROCK = '#6a4a2e', STONE = '#d8c8a4';
  const leg = (ctx, x, y, a, l1, l2, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); const kx = x + Math.sin(a) * l1, ky = y + Math.cos(a) * l1; ctx.lineTo(kx, ky); ctx.lineTo(kx - Math.sin(a) * l2 * 0.4, ky + l2); ctx.lineTo(kx - Math.sin(a) * l2 * 0.4 + 22, ky + l2 + 4); ctx.stroke(); };
  const ribs = (ctx, x0, n, dx, y, h, w) => { ctx.lineWidth = w || 5; for (let i = 0; i < n; i++) { const x = x0 + i * dx, k = 1 - Math.abs(i - n / 2) / n; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y + h * k * 0.6, x - 5, y + h * k); ctx.stroke(); } };
  const FOS = [
    { n: 'un schelet de T-rex', t: 'Cel mai faimos dinozaur carnivor. Primul schelet de T-rex a fost găsit acum peste 100 de ani, în America.', draw: function (ctx, t) {
      ctx.beginPath(); ctx.moveTo(-330, -40); ctx.quadraticCurveTo(-200, -90, -40, -60); ctx.quadraticCurveTo(80, -40, 190, -110); ctx.stroke();
      for (let i = 0; i < 12; i++) { const x = -200 + i * 20; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, -70 + Math.abs(i - 6) * 2); ctx.quadraticCurveTo(x + 10, 0, x - 5, 40 - Math.abs(i - 6) * 4); ctx.stroke(); }
      ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-60, -50); ctx.lineTo(-40, 60); ctx.lineTo(-70, 140); ctx.lineTo(-30, 150); ctx.moveTo(-20, -50); ctx.lineTo(20, 60); ctx.lineTo(0, 140); ctx.lineTo(40, 150); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(150, -80); ctx.lineTo(175, -40); ctx.lineTo(160, -20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(190, -150); ctx.quadraticCurveTo(300, -170, 330, -110); ctx.lineTo(290, -85); ctx.quadraticCurveTo(230, -70, 190, -90); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ROCK; ctx.beginPath(); ctx.arc(240, -130, 12, 0, TAU); ctx.fill(); ctx.fillStyle = BONE; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(250 + i * 12, -92); ctx.lineTo(255 + i * 12, -78); ctx.lineTo(260 + i * 12, -92); ctx.fill(); }
    } },
    { n: 'un craniu de Triceratops', t: 'Craniul lui Triceratops e uriaș: aproape 2 metri, cât un om matur! Avea 3 coarne și un guler de os.', draw: function (ctx) {
      ctx.beginPath(); ctx.moveTo(-60, -120); ctx.quadraticCurveTo(80, -230, 230, -120); ctx.quadraticCurveTo(250, -30, 180, 40); ctx.lineTo(60, 60); ctx.quadraticCurveTo(-40, 90, -150, 80); ctx.lineTo(-250, 60); ctx.quadraticCurveTo(-260, 20, -210, 0); ctx.quadraticCurveTo(-120, -60, -60, -120); ctx.fill();
      ctx.fillStyle = ROCK; ctx.beginPath(); ctx.ellipse(110, -110, 40, 26, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(180, -60, 26, 20, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(-50, -20, 20, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(-170, 30, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = BONE; for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.32; ctx.beginPath(); ctx.arc(90 + Math.cos(a) * 160, -40 + Math.sin(a) * 140, 12, 0, Math.PI * 2); ctx.fill(); }
      const horn = (x, y, a, l, w) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(-w * 0.3, -l * 0.6, 0, -l); ctx.quadraticCurveTo(w * 0.2, -l * 0.5, w, 0); ctx.fill(); ctx.restore(); };
      horn(-60, -60, -1.0, 170, 22); horn(-20, -40, -0.9, 150, 20); horn(-200, -5, -0.6, 60, 14);
      ctx.beginPath(); ctx.moveTo(-250, 60); ctx.quadraticCurveTo(-300, 50, -290, 90); ctx.lineTo(-240, 80); ctx.fill();
      ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-150, 90); ctx.quadraticCurveTo(-30, 140, 80, 90); ctx.stroke();
      ctx.fillStyle = ROCK; for (let i = 0; i < 6; i++) ctx.fillRect(-140 + i * 30, 92 + Math.sin(i) * 3, 6, 12);
    } },
    { n: 'un schelet de Stegosaurus', t: 'Stegosaurus avea plăci mari pe spate și 4 țepi în coadă. Plăcile poate îl ajutau să se încălzească la soare sau să-și sperie dușmanii.', draw: function (ctx) {
      ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-350, 30); ctx.quadraticCurveTo(-150, -110, 30, -90); ctx.quadraticCurveTo(200, -70, 300, 20); ctx.stroke();
      for (let i = 0; i < 9; i++) { const u = i / 8, x = -250 + u * 470, y = -60 - Math.sin(u * Math.PI) * 60, h = 40 + Math.sin(u * Math.PI) * 50; ctx.beginPath(); ctx.moveTo(x - 22, y + 8); ctx.lineTo(x, y - h); ctx.lineTo(x + 22, y + 8); ctx.closePath(); ctx.fill(); }
      ribs(ctx, -130, 10, 22, -80, 110);
      for (const [x, a] of [[-330, -0.9], [-310, -0.5], [-345, 0.6], [-325, 0.9]]) { ctx.save(); ctx.translate(x, 30); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(0, -60); ctx.lineTo(6, 0); ctx.fill(); ctx.restore(); }
      leg(ctx, -80, -40, -0.2, 90, 80, 12); leg(ctx, -40, -40, 0.1, 90, 80, 11); leg(ctx, 170, -40, 0.15, 70, 60, 10); leg(ctx, 200, -30, -0.1, 70, 60, 9);
      ctx.beginPath(); ctx.ellipse(310, 30, 34, 16, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = ROCK; ctx.beginPath(); ctx.arc(318, 24, 5, 0, Math.PI * 2); ctx.fill();
    } },
    { n: 'un schelet de Brachiosaurus', t: 'Gâtul lui Brachiosaurus avea vertebre uriașe, unele cât un copil! Paleontologii găsesc de obicei doar câteva oase și ghicesc restul.', draw: function (ctx) {
      ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-380, 40); ctx.quadraticCurveTo(-200, -40, -60, -20); ctx.quadraticCurveTo(80, -10, 150, -80); ctx.quadraticCurveTo(220, -170, 250, -200); ctx.stroke();
      for (let i = 0; i < 10; i++) { const u = i / 9, x = 160 + u * 85, y = -90 - u * 110; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(275, -205, 34, 18, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = ROCK; ctx.beginPath(); ctx.arc(275, -212, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = BONE;
      ribs(ctx, -130, 9, 24, -25, 110, 6);
      leg(ctx, -140, -10, -0.1, 100, 90, 15); leg(ctx, -100, -10, 0.15, 100, 90, 13); leg(ctx, 60, -20, 0.05, 110, 90, 14); leg(ctx, 100, -25, -0.15, 110, 90, 12);
    } },
    { n: 'un schelet de Pteranodon', t: 'Oasele lui Pteranodon erau goale pe dinăuntru, ca la păsări, ca să fie ușor în zbor. Aripa era făcută din pielea întinsă pe un deget foarte lung!', draw: function (ctx) {
      ctx.lineWidth = 7; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(s * 90, -60); ctx.lineTo(s * 160, -20); ctx.lineTo(s * 380, -110); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s * 160, -20); ctx.lineTo(s * 175, 10); ctx.moveTo(s * 160, -20); ctx.lineTo(s * 185, -5); ctx.stroke(); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(s * 10, 60); ctx.lineTo(s * 40, 130); ctx.lineTo(s * 30, 180); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(0, 20, 22, 50, 0, 0, Math.PI * 2); ctx.fill(); ribs(ctx, -14, 4, 9, 0, 40, 3);
      ctx.beginPath(); ctx.moveTo(-10, -60); ctx.lineTo(-170, -70); ctx.lineTo(-10, -40); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(120, -140); ctx.lineTo(0, -45); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(0, -55, 22, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = ROCK; ctx.beginPath(); ctx.arc(-6, -58, 6, 0, Math.PI * 2); ctx.fill();
    } },
    { n: 'un amonit', t: 'Amoniții erau rude ale caracatițelor, cu o cochilie în spirală. Au trăit în mări pe vremea dinozaurilor. Fosilele lor se găsesc și în România!', draw: function (ctx) {
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.arc(0, 0, 170, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#8a7652'; ctx.lineWidth = 5;
      ctx.beginPath(); for (let a = 0; a < Math.PI * 7; a += 0.05) { const r = 170 * Math.exp(-a * 0.12); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke();
      ctx.lineWidth = 3; for (let a = 0; a < Math.PI * 6; a += 0.22) { const r1 = 170 * Math.exp(-a * 0.12), r2 = 170 * Math.exp(-(a + Math.PI * 2) * 0.12); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); ctx.stroke(); }
    } },
    { n: 'un trilobit', t: 'Trilobiții au trăit în mări acum peste 500 de milioane de ani, cu mult înaintea dinozaurilor. Erau rude cu insectele și racii și aveau ochi făcuți din cristale!', draw: function (ctx) {
      ctx.save(); ctx.rotate(-0.2); ctx.fillStyle = STONE; ctx.beginPath(); ctx.ellipse(0, 0, 140, 210, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#7a6648'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, -150, 135, 70, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.stroke(); ctx.fillStyle = '#b8a47e'; ctx.beginPath(); ctx.ellipse(0, -160, 40, 50, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(-70, -150, 18, 14, 0, 0, Math.PI * 2); ctx.ellipse(70, -150, 18, 14, 0, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 12; i++) { const y = -90 + i * 22, w = 130 * Math.sqrt(1 - Math.pow((y + 10) / 220, 2)); ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(0, y + 10, w, y); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-40, -100); ctx.lineTo(-30, 190); ctx.moveTo(40, -100); ctx.lineTo(30, 190); ctx.stroke(); ctx.restore();
    } },
    { n: 'un pește fosil', t: 'Când un pește moare și e acoperit repede de mâl, oasele lui se pot transforma în piatră. Așa vedem azi pești de acum milioane de ani, cu fiecare os la locul lui.', draw: function (ctx) {
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-280, 0); ctx.quadraticCurveTo(0, -20, 230, 0); ctx.stroke();
      ctx.lineWidth = 3; for (let i = 0; i < 22; i++) { const x = -200 + i * 19, k = Math.sin((i + 1) / 23 * Math.PI); ctx.beginPath(); ctx.moveTo(x, -8); ctx.quadraticCurveTo(x + 12, -60 * k, x + 22, -100 * k); ctx.moveTo(x, -4); ctx.quadraticCurveTo(x + 12, 50 * k, x + 22, 90 * k); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-280, 0); ctx.lineTo(-360, -80); ctx.lineTo(-340, 0); ctx.lineTo(-360, 80); ctx.closePath(); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(230, -60); ctx.quadraticCurveTo(320, -40, 330, 10); ctx.quadraticCurveTo(300, 60, 230, 60); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(285, -15, 14, 0, Math.PI * 2); ctx.stroke();
    } }
  ];
  /* ---------- desen: texturi pre-randate pentru groapa de fosile ---------- */
  const sh = A.shade, PW = 880, PH = 460, SC = 2;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rng = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  /* stânca de pe fundul gropii */
  const bedTex = () => A.cached('dino-bed', PW * SC, PH * SC, (c) => {
    c.scale(SC, SC); const g = c.createLinearGradient(0, 0, PW, PH); g.addColorStop(0, '#6f4e32'); g.addColorStop(0.5, ROCK); g.addColorStop(1, '#5c3f27'); c.fillStyle = g; c.fillRect(0, 0, PW, PH);
    const r = rng(41);
    for (let i = 0; i < 260; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,225,180,0.05)' : 'rgba(30,16,6,0.07)'; c.beginPath(); c.ellipse(r() * PW, r() * PH, 8 + r() * 46, 5 + r() * 22, r() * 3, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(40,24,12,0.35)'; c.lineWidth = 1.2; c.lineJoin = 'round';
    for (let i = 0; i < 9; i++) { let x = r() * PW, y = r() * PH, a = r() * TAU; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * (14 + r() * 22); y += Math.sin(a) * (14 + r() * 22); c.lineTo(x, y); } c.stroke(); }
    for (let i = 0; i < 26; i++) { const x = r() * PW, y = r() * PH, s = 3 + r() * 6; c.fillStyle = 'rgba(30,16,6,0.3)'; c.beginPath(); c.ellipse(x + 1.5, y + 2, s, s * 0.7, 0, 0, TAU); c.fill(); c.fillStyle = sh('#8a7660', (r() - 0.5) * 0.3); c.beginPath(); c.ellipse(x, y, s, s * 0.7, 0, 0, TAU); c.fill(); }
  });
  /* fosila i, cu relief: umbră pe stâncă, margine luminată sus-stânga, margine umbrită jos-dreapta */
  const fosTex = (i) => A.cached('dino-fos-' + i, PW * SC, PH * SC, (c, w, h) => {
    const o = mk(w, h), x = o.getContext('2d'); x.scale(SC, SC); x.translate(440, 240);
    x.strokeStyle = BONE; x.fillStyle = BONE; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 9; FOS[i].draw(x, 0);
    const sil = (col) => { const s = mk(w, h), q = s.getContext('2d'); q.drawImage(o, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, w, h); return s; };
    const rim = (src, dx, dy) => { const s = mk(w, h), q = s.getContext('2d'); q.drawImage(src, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(o, dx, dy); return s; };
    const dk = sil('#2a1808'), lt = sil('#ffffff');
    /* osul: ton cald care se închide spre dreapta-jos, cu pori fini */
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; const og = x.createLinearGradient(0, 0, w, h); og.addColorStop(0, 'rgba(150,110,60,0)'); og.addColorStop(1, 'rgba(150,110,60,0.34)'); x.fillStyle = og; x.fillRect(0, 0, w, h);
    const rr = rng(5 + i); for (let k = 0; k < 1500; k++) { x.fillStyle = rr() < 0.6 ? 'rgba(140,104,60,0.16)' : 'rgba(255,255,255,0.2)'; x.beginPath(); x.ellipse(rr() * w, rr() * h, 1 + rr() * 5, 0.8 + rr() * 1.6, rr() * 3, 0, TAU); x.fill(); }
    c.globalAlpha = 0.42; c.drawImage(dk, 5 * SC, 6 * SC); c.globalAlpha = 1; c.drawImage(o, 0, 0);
    c.globalAlpha = 0.34; c.drawImage(rim(dk, -2.2 * SC, -2.8 * SC), 0, 0); c.globalAlpha = 0.6; c.drawImage(rim(lt, 1.6 * SC, 2 * SC), 0, 0); c.globalAlpha = 1;
  });
  /* nisipul care acoperă fosila */
  const SW = 800, SH = 400;
  const sandTex = () => A.cached('dino-sand', SW, SH, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#e2c48c'); g.addColorStop(1, '#cfae76'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let i = 0; i < 70; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,240,205,0.16)' : 'rgba(150,112,60,0.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 60, 8 + r() * 18, (r() - 0.5) * 0.5, 0, TAU); c.fill(); }
    for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(120,88,44,0.3)' : 'rgba(255,246,220,0.4)'; c.fillRect(r() * w, r() * h, 1.4, 1.4); }
    c.strokeStyle = 'rgba(150,112,60,0.22)'; c.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const y = 20 + i * 33 + r() * 10; c.beginPath(); for (let xx = 0; xx <= w; xx += 40) { const yy = y + Math.sin(xx * 0.02 + i * 1.7) * 6; xx ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  });
  /* pensula paleontologului: vârful perilor în (0,0), coada în sus */
  function brush(ctx, x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(0, 5, 15, 0); ctx.lineTo(11, -34); ctx.lineTo(-11, -34); ctx.closePath(); const bg = ctx.createLinearGradient(-15, 0, 15, 0); bg.addColorStop(0, '#f0d49a'); bg.addColorStop(0.5, '#dcb873'); bg.addColorStop(1, '#a8823f'); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = '#7a5a26'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(110,80,30,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = -4; i <= 4; i++) { ctx.moveTo(i * 2.3, -33); ctx.lineTo(i * 3.2, -1); } ctx.stroke();
    A.cylinder(ctx, -12.5, -50, 25, 17, '#aab4c4', true); ctx.strokeStyle = 'rgba(50,58,72,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(-12.5, -50, 25, 17);
    ctx.beginPath(); ctx.moveTo(-11, -50); ctx.bezierCurveTo(-13, -84, -5, -110, -7, -142); ctx.quadraticCurveTo(0, -152, 7, -142); ctx.bezierCurveTo(5, -110, 13, -84, 11, -50); ctx.closePath();
    const hg = ctx.createLinearGradient(-12, 0, 12, 0); hg.addColorStop(0, '#d89456'); hg.addColorStop(0.45, '#b9713a'); hg.addColorStop(1, '#7c4520'); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = '#5a3216'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(-4, -100, 1.8, 30, 0.02, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a2a12'; ctx.beginPath(); ctx.arc(0, -138, 2.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /* asteroidul: o stâncă neregulată, încinsă pe partea din față */
  function asteroid(ctx, x, y, r, t, dirx, diry) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.8);
    if (A.REAL && A.ob && A.ob(ctx, 'piatra1', 0, 0, r * 2.5, 0, { ay: 0.5 })) { const g = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.7); g.addColorStop(0, 'rgba(255,170,70,0.25)'); g.addColorStop(0.6, 'rgba(255,120,30,0.55)'); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.7, 0, TAU); ctx.fill(); ctx.restore(); return; }
    A.blob(ctx, 0, 0, r, 0, { seed: 5, amp: 0.3, points: 10 }); const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, '#8a7868'); g.addColorStop(0.6, '#5c4c40'); g.addColorStop(1, '#30261f'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#231a14'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(30,22,16,0.5)'; for (const [a, b, c] of [[-0.3, 0.2, 0.2], [0.35, -0.25, 0.15], [0.1, 0.45, 0.11], [-0.45, -0.3, 0.1]]) { ctx.beginPath(); ctx.ellipse(a * r, b * r, c * r, c * r * 0.8, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    const hg = ctx.createRadialGradient(x + dirx * r * 0.7, y + diry * r * 0.7, 0, x + dirx * r * 0.4, y + diry * r * 0.4, r * 1.5); hg.addColorStop(0, 'rgba(255,236,170,0.9)'); hg.addColorStop(0.5, 'rgba(255,150,50,0.45)'); hg.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, TAU); ctx.fill();
  }
  function puff(ctx, x, y, r, col, a) { if (a <= 0.004 || r <= 0.5) return; const g = ctx.createRadialGradient(x, y - r * 0.15, 0, x, y, r); g.addColorStop(0, A.rgba(col, a)); g.addColorStop(0.6, A.rgba(col, a * 0.6)); g.addColorStop(1, A.rgba(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }

  defineModule({
    id: 'dinosaurs', title: 'Dinozaurii', sub: 'Cât de mari erau, ce mâncau și ce s-a întâmplat cu ei',
    start: function (api) {
      const ctx = api.ctx; let fond = null, mode = 'gallery', sel = 0, st = 0, sand = null, found = 0;
      const rm = api.row(''), bs = {};
      [['gallery', '🦖 Dinozaurii'], ['meteor', '☄️ Meteoritul'], ['dig', '⛏️ Caută fosile']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rg = api.row(''), rmt = api.row(''), rdg = api.row('');
      const rc = api.row(''); let cat = 'world'; const cb = {};
      const CATN = { world: '🦖 Pe uscat', sea: '🌊 În mare', ro: '🇷🇴 Găsiți în România' };
      for (const k in CATN) cb[k] = api.button(rc, CATN[k], () => setCat(k, true));
      const db = DINO.map((d, i) => api.button(rg, d.n.split(' ')[0].replace('Iguanodontul', 'Iguanodon (Cornet)'), () => pick(i)));
      function setCat(k, say) { cat = k; for (const q in cb) cb[q].classList.toggle('on', q === k); db.forEach((b, j) => { b.style.display = DINO[j].cat === k ? '' : 'none'; }); if (DINO[sel].cat !== k) pick(DINO.findIndex((d) => d.cat === k)); if (say && k === 'ro') api.say('<b>🇷🇴 Dinozaurii din România.</b> Acum 70 de milioane de ani, <b>Țara Hațegului</b> era o <b>insulă</b> în mijlocul unei mări calde. Pe ea trăiau dinozauri <b>pitici</b>, mult mai mici decât rudele lor de pe continente. I-a descoperit baronul <b>Franz Nopcsa</b>, acum peste 100 de ani. Azi acolo e <b>Geoparcul Țara Hațegului</b>. Mai vechi, la <b>Cornet (Bihor)</b>, s-au găsit mii de oase de iguanodonți.'); else if (say && k === 'sea') api.say('<b>🌊 Monștrii mărilor.</b> Pe vremea dinozaurilor, în mări trăiau reptile uriașe: ihtiozauri, plesiozauri și mozazauri. Ele <b>nu erau dinozauri</b>, dar erau rudele lor. Megalodonul, cel mai mare rechin, a trăit mult mai târziu.'); }
      api.button(rmt, '▶ Pornește povestea', () => { st = 0; });
      api.button(rdg, '🔄 Groapă nouă', () => resetSand());
      function pick(i) { sel = i; st = 0; db.forEach((b, j) => b.classList.toggle('on', j === i)); const d = DINO[i]; api.say('<b>' + d.n + '.</b> ' + d.t + (d.where ? ' <i>(' + d.where + ')</i>' : '')); }
      function setMode(m) { mode = m; st = 0; for (const k in bs) bs[k].classList.toggle('on', k === m); rg.style.display = rc.style.display = m === 'gallery' ? '' : 'none'; rmt.style.display = m === 'meteor' ? '' : 'none'; rdg.style.display = m === 'dig' ? '' : 'none'; if (m === 'gallery') { setCat(DINO[sel].cat, false); pick(sel); } else if (m === 'meteor') api.say('Acum <b>66 de milioane de ani</b>, un <b>asteroid</b> mare cât un oraș a lovit Pământul. Praful a acoperit Soarele mulți ani, s-a făcut frig, plantele s-au uscat și dinozaurii mari au dispărut. Dar unii au supraviețuit: <b>păsările</b> de azi sunt urmașii dinozaurilor! 🐦'); else { resetSand(); api.say('Dinozaurii au lăsat <b>fosile</b>: oase care, în milioane de ani, s-au transformat în piatră. <b>Paleontologii</b> le scot din pământ cu grijă, cu pensule. Freacă cu degetul ca să dai nisipul la o parte!'); } api.layout(); }
      const GW = 40, GH = 22; let fos = 0, first = true; function resetSand() { sand = new Float32Array(GW * GH).fill(1); found = 0; if (first) { first = false; fos = Math.floor(Math.random() * FOS.length); } else { let n; do { n = Math.floor(Math.random() * FOS.length); } while (n === fos); fos = n; } }
      let V = null;
      /* pensula urmărește degetul (doar desen; săpatul rămâne ca înainte) */
      const BR = { x: 842, y: 468, tx: 842, ty: 468, act: 0, used: false };
      const aim = (x, y) => { if (mode !== 'dig' || !V) return; const p = V.inv(x, y); BR.tx = clamp(p[0], 70, 930); BR.ty = clamp(p[1], 100, 540); BR.act = 1; BR.used = true; };
      api.pointer({ move: (x, y) => { aim(x, y); if (mode !== 'dig' || !V || !sand) return; const p = V.inv(x, y); const gx = (p[0] - 100) / 800 * GW, gy = (p[1] - 120) / 400 * GH; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const d = Math.hypot(i + 0.5 - gx, (j + 0.5 - gy) * 1.3); if (d < 2.2) sand[j * GW + i] = Math.max(0, sand[j * GW + i] - 0.25 * (2.2 - d)); } }, down: (x, y) => { aim(x, y); } });

      /* ---------- peisajul mezozoic (dark = cât de întunecat e cerul după impact) ---------- */
      let X0 = -400, X1 = 1400;
      function volcano(cx, base, hw, h, c, D, smoke, t) {
        const top = base - h;
        if (smoke > 0) for (let i = 0; i < 7; i++) { const u = ((t * 0.045 + i / 7) % 1); puff(ctx, cx + 4 + u * u * 190, top - 4 - u * 120 + Math.sin(u * 6 + i) * 5, 9 + u * 50, D('#d9d2cc'), 0.6 * Math.sin(u * Math.PI) * smoke); }
        ctx.beginPath(); ctx.moveTo(cx - hw, base); ctx.bezierCurveTo(cx - hw * 0.5, base - h * 0.14, cx - hw * 0.2, base - h * 0.66, cx - hw * 0.075, top);
        ctx.quadraticCurveTo(cx - hw * 0.02, top + h * 0.045, cx + hw * 0.03, top + h * 0.02); ctx.quadraticCurveTo(cx + hw * 0.06, top + h * 0.04, cx + hw * 0.09, top + h * 0.01);
        ctx.bezierCurveTo(cx + hw * 0.24, base - h * 0.62, cx + hw * 0.55, base - h * 0.16, cx + hw * 1.08, base); ctx.closePath();
        const g = ctx.createLinearGradient(cx - hw * 0.5, top, cx + hw * 0.6, base); g.addColorStop(0, D(sh(c, 0.22))); g.addColorStop(0.5, D(c)); g.addColorStop(1, D(sh(c, -0.16))); ctx.fillStyle = g; ctx.fill();
        /* șanțuri săpate de ploi pe pante */
        ctx.strokeStyle = A.rgba('#3a2f4a', 0.14); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) { const s = (i - 3) / 3.6; ctx.beginPath(); ctx.moveTo(cx + s * hw * 0.07, top + h * 0.07); ctx.quadraticCurveTo(cx + s * hw * 0.2, base - h * 0.5, cx + s * hw * 0.62, base - h * 0.06); ctx.stroke(); }
        const hz = ctx.createLinearGradient(0, base - h * 0.45, 0, base); hz.addColorStop(0, A.rgba('#f4e6cc', 0)); hz.addColorStop(1, A.rgba('#f4e6cc', 0.5)); ctx.fillStyle = hz; ctx.fillRect(cx - hw * 1.1, base - h * 0.45, hw * 2.3, h * 0.45);
      }
      /* peisajul cretacic randat, pentru animalele sculptate (orizontul la y = 400) */
      function peisaj() {
        if (!fond) { fond = new Image(); fond.src = 'documentar/dz/peisaj.webp'; }
        if (!fond.complete || !fond.naturalWidth) return false;
        const w = Math.max(1900, X1 - X0 + 4), h = w * fond.naturalHeight / fond.naturalWidth; ctx.drawImage(fond, 500 - w / 2, 400 - 0.6 * h, w, h); return true;
      }
      function land(t, dark) {
        const D = (c) => dark > 0 ? A.mix(c, '#2a1c1a', dark) : c, HZ = 470;
        const g = ctx.createLinearGradient(0, -260, 0, HZ); g.addColorStop(0, D('#6aa6d2')); g.addColorStop(0.62, D('#c4dcd8')); g.addColorStop(1, D('#f6e2b8')); ctx.fillStyle = g; ctx.fillRect(X0, -1400, X1 - X0, 1400 + HZ + 2);
        if (dark < 0.5) { ctx.save(); ctx.globalAlpha = 1 - dark * 2; A.cloud(ctx, 110 + Math.sin(t * 0.03) * 14, 120, 30, 0.7); A.cloud(ctx, 560 + Math.sin(t * 0.025 + 2) * 14, 70, 38, 0.75); A.cloud(ctx, 1010, 180, 26, 0.6); ctx.restore(); }
        volcano(820, HZ, 250, 150, '#a9a6c4', D, 0, t);
        volcano(250, HZ, 330, 262, '#9790b6', D, 1 - dark * 0.6, t);
        const ridge = (amp, base, f, off, c0, c1) => { const rg = ctx.createLinearGradient(0, HZ - base - amp, 0, HZ); rg.addColorStop(0, D(c0)); rg.addColorStop(1, D(c1)); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(X0, HZ + 1); for (let x = X0; x <= X1 + 30; x += 30) { const u = x * f + off; ctx.lineTo(x, HZ - base - amp * (0.5 + 0.4 * A.noise1(u) + 0.12 * A.noise1(u * 3.3 + 2))); } ctx.lineTo(X1 + 30, HZ + 1); ctx.fill(); };
        ridge(70, 10, 0.0021, 4, '#8fa9a0', '#b4c6ae');
        ridge(38, 0, 0.0036, 11, '#6f9a6a', '#8fb07a');
        /* pădure îndepărtată de conifere și ferigi-copac */
        ctx.save(); ctx.globalAlpha = 0.85 * (1 - dark * 0.75);
        for (let i = 0; i < 14; i++) { const x = -330 + i * 128 + (i * 53) % 40; if (x < X0 - 60 || x > X1 + 60) continue; if (i % 3 === 0) window.CreatureH('palm', ctx, x, HZ + 2, 58 + (i % 4) * 8, t, { seed: i, v: 'treefern', color: '#5a9456' }); else window.Creatures.draw('conifer', ctx, x, HZ + 2, 44 + (i * 7) % 18, t, { seed: i, color: '#4f8562' }); }
        ctx.restore();
        /* solul: pajiște de ferigi cu petice de pământ, pietre și smocuri */
        const gg = ctx.createLinearGradient(0, HZ, 0, HZ + 150); gg.addColorStop(0, D('#a4b266')); gg.addColorStop(0.3, D('#869a4c')); gg.addColorStop(1, D('#5d7236')); ctx.fillStyle = gg; ctx.fillRect(X0, HZ, X1 - X0, 1400);
        ctx.fillStyle = A.rgba('#fff6d8', 0.16 * (1 - dark)); ctx.fillRect(X0, HZ, X1 - X0, 2);
        for (let i = 0; i < 26; i++) { const x = -900 + (i * 397) % 2800, y = HZ + 12 + (i * 67) % 120, s = 0.6 + (y - HZ) / 110; ctx.fillStyle = A.rgba(dark > 0.3 ? '#3a2c22' : '#b59a66', 0.4); ctx.beginPath(); ctx.ellipse(x, y, 46 * s, 6.5 * s, 0, 0, TAU); ctx.fill(); }
        for (let i = 0; i < 22; i++) { const x = -900 + (i * 523) % 2800, y = HZ + 16 + (i * 89) % 116, s = (2.5 + (i % 4)) * (0.6 + (y - HZ) / 110); ctx.fillStyle = 'rgba(40,36,24,0.25)'; ctx.beginPath(); ctx.ellipse(x + s * 0.4, y + s * 0.45, s * 1.25, s * 0.5, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y, s * 1.2, s * 0.78, 0, 0, TAU); const sg = ctx.createLinearGradient(0, y - s, 0, y + s); sg.addColorStop(0, D('#c2bcae')); sg.addColorStop(1, D('#7e7868')); ctx.fillStyle = sg; ctx.fill(); }
        ctx.strokeStyle = A.rgba(dark > 0.3 ? '#1e2a16' : '#4c6a2c', 0.55); ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i < 70; i++) { const x = -900 + (i * 211) % 2800, y = HZ + 8 + (i * 47) % 128, s = 0.7 + (y - HZ) / 90; ctx.moveTo(x - 4 * s, y); ctx.lineTo(x - 6 * s, y - 7 * s); ctx.moveTo(x, y); ctx.lineTo(x, y - 9 * s); ctx.moveTo(x + 4 * s, y); ctx.lineTo(x + 6 * s, y - 7 * s); }
        ctx.stroke();
      }
      /* plantele din planul apropiat; front = cele din fața animalelor */
      function flora(t, front, a) {
        ctx.save(); ctx.globalAlpha = a;
        if (!front) { window.CreatureH('palm', ctx, 52, 484, 190, t, { seed: 1, v: 'treefern' }); window.CreatureH('palm', ctx, 352, 478, 150, t, { seed: 2 }); window.CreatureH('palm', ctx, 716, 480, 70, t, { seed: 3, v: 'cycad' }); window.CreatureH('palm', ctx, 950, 486, 210, t, { seed: 4 }); window.CreatureH('fern', ctx, 150, 486, 40, t, { seed: 5 }); window.CreatureH('fern', ctx, 840, 484, 44, t, { seed: 6 }); }
        else { window.CreatureH('fern', ctx, 20, 592, 96, t, { seed: 7 }); window.CreatureH('fern', ctx, 985, 596, 104, t, { seed: 8 }); window.CreatureH('palm', ctx, 838, 590, 64, t, { seed: 9, v: 'cycad' }); window.CreatureH('fern', ctx, 420, 600, 50, t, { seed: 10 }); }
        ctx.restore();
      }
      setMode('gallery');
      return {
        frame: function (dt, t) {
          st += dt;
          ctx.fillStyle = '#1a1410'; ctx.fillRect(0, 0, api.W, api.H);
          V = window.Fit(api, 1000, 600, { dy: mode === 'gallery' && api.W < 600 ? 180 : 0 }); ctx.save(); V.apply(ctx);
          const fsz = (px) => Math.max(px, 12 / V.k), F = fsz(14), LB = A.LABEL_BG, narrow = V.k < 0.6;
          X0 = -V.ox / V.k - 20; X1 = (api.W - V.ox) / V.k + 20;
          if (mode === 'gallery') {
            const d = DINO[sel], S = d.s, sea = S.plan === 'marine', fly = S.plan === 'ptero' && S.kind === 'fly', gy = sea ? 375 : 490, py = fly && Dino.sculptat && Dino.sculptat(d.k) ? 330 : gy;
            const ext = window.Dino.extent(d.k), len = ext[1] - ext[0], maxH = Math.max(fly ? S.flyH + 1.2 : S.top, 1.3), ppm = Math.min((Dino.sculptat && Dino.sculptat(d.k) && V.k >= 0.6 ? 300 : 330) / maxH, 640 / len);
            const kh = 1.15 * ppm, dh = (sea ? S.L * S.D * 1.3 : fly ? S.flyH : d.h) * ppm, d3 = Dino.sculptat && Dino.sculptat(d.k), walk = d3 ? 0 : Math.sin(st * 0.4) * 24;
            const DX = 590 + walk - (ext[0] + ext[1]) / 2 * ppm * -1;
            if (sea) {
              const fm = window.FundMarin && A.cached('dino-mare-' + Math.round(api.W) + 'x' + Math.round(api.H) + '-' + (A.vgN || 0), api.W, api.H, (c) => { V.apply(c); window.FundMarin(c, { x0: X0, x1: X1, y0: -V.oy / V.k - 5, y1: (api.H - V.oy) / V.k + 5 }); });
              if (fm) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(fm, 0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); } else {
              const wg = ctx.createLinearGradient(0, -200, 0, 620); wg.addColorStop(0, '#2f8fd0'); wg.addColorStop(0.5, '#1a5a96'); wg.addColorStop(1, '#0b2a50'); ctx.fillStyle = wg; ctx.fillRect(X0, -1400, X1 - X0, 2800);
              for (let i = 0; i < 8; i++) { const x = X0 + ((i * 197 + t * 8) % (X1 - X0)); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x + 60, -200); ctx.lineTo(x - 80, 620); ctx.lineTo(x - 130, 620); ctx.fill(); }
              ctx.fillStyle = '#c8a86a'; ctx.beginPath(); ctx.moveTo(X0, 700); for (let x = X0; x <= X1; x += 40) ctx.lineTo(x, 560 + Math.sin(x * 0.02) * 10); ctx.lineTo(X1, 700); ctx.fill(); }
              for (let i = 0; i < 14; i++) { const u = ((t * 0.15 + i / 14) % 1); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X0 + ((i * 131) % (X1 - X0)), 560 - u * 700, 3 + i % 3, 0, TAU); ctx.stroke(); }
              window.Dino.draw(ctx, d.k, DX, gy, ppm, t, { face: -1 });
              window.People.draw(ctx, 200, gy - 40 + Math.sin(t) * 4, kh, t, { age: 'child', pose: 'float', seed: 3, hair: '#5a3824', hairStyle: 'short', shirt: '#ee5a5a', pants: '#3a5fb0', shorts: true, look: [0.7, 0] });
              A.label(ctx, 'tu (1,15 m)', 200, gy + 20 + F * 1.1, { size: F, bg: LB });
              A.label(ctx, 'lung: ' + S.L.toLocaleString('ro-RO') + ' m', narrow ? 10 : 140, 70, { size: fsz(15), align: 'left', bg: LB });
            } else {
              const foto = d3 && peisaj(); if (!foto) { land(t, 0); flora(t, false, 1); }
              if (d3) { /* umbra e în randare */ } else if (!fly) A.groundShadow(ctx, DX - (ext[0] + ext[1]) / 2 * ppm, gy + 4, Math.min(340, len * ppm * 0.45), 12, 0.35); else A.groundShadow(ctx, DX, gy + 4, S.span * ppm * 0.2, 8, 0.15);
              window.Dino.draw(ctx, d.k, DX, py + (py < gy ? Math.sin(t * 0.8) * 9 : 0), ppm, t, { face: -1, walk: 0.6, sosire: st });
              window.People.draw(ctx, 200, gy, kh, t, { age: 'child', pose: 'wave', shadow: true, seed: 3, hair: '#5a3824', hairStyle: 'short', shirt: '#ee5a5a', pants: '#3a5fb0', shorts: true, shoes: '#f0f0f4', look: [0.7, -0.5], mouth: 'open' });
              if (!foto) flora(t, true, 1);
              A.label(ctx, 'tu (1,15 m)', 200, gy + 10 + F * 1.1, { size: F, bg: LB });
              if (!fly) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(110, gy - dh); ctx.lineTo(920, gy - dh); ctx.stroke(); ctx.setLineDash([]); }
              A.label(ctx, (S.plan === 'ptero' ? 'aripi: ' + S.span.toLocaleString('ro-RO') + ' m' + (fly ? '' : ' · înalt: ' + d.h.toLocaleString('ro-RO') + ' m') : 'înalt: ' + d.h.toLocaleString('ro-RO') + ' m'), narrow ? 10 : 120, fly ? 70 : gy - dh - F * 1.15, { size: fsz(15), align: 'left', bg: LB });
            }
            /* fișa cu date */
            const rows = [[d.s.plan === 'ptero' ? 'Aripi' : 'Lungime', d.L.toLocaleString('ro-RO') + ' m', '#ffd166'], ['Greutate', d.w, '#9ad0ff'], ['Mânca', d.f.replace(/^[^a-zăâîșț]+/i, ''), /carnivor/.test(d.f) ? '#ff8a7a' : /pește/.test(d.f) ? '#7ad0e8' : '#8ee08a'], ['A trăit', d.p, '#d4b8ff'], ['Unde', d.where, '#ffb0d0']];
            const cf = fsz(13) * (narrow ? 0.92 : 1), lh = cf * (narrow ? 1.35 : 1.75), ct = narrow ? 2.2 : 2.9, cw = narrow ? 980 : Math.max(300, cf * 22.5), ch = cf * ct + lh * 5 + cf * 0.5, cx0 = narrow ? (1000 - cw) / 2 : 980 - cw, cy0 = narrow ? gy + 26 + F * 2.2 : 30;
            A.panel(ctx, cx0, cy0, cw, ch, { r: 14, bg: 'rgba(10,15,35,0.84)' });
            A.text(ctx, d.n, cx0 + cw / 2, cy0 + cf * (narrow ? 1.15 : 1.5), { size: cf * 1.35, color: '#ffe08a', halo: false });
            ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx0 + cf, cy0 + cf * (ct - 0.2)); ctx.lineTo(cx0 + cw - cf, cy0 + cf * (ct - 0.2)); ctx.stroke();
            rows.forEach(([a, b, c], i) => { const y = cy0 + cf * ct + lh * (i + 0.5); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx0 + cf * 1.3, y, cf * 0.3, 0, TAU); ctx.fill(); A.text(ctx, a, cx0 + cf * 2.1, y, { size: cf, align: 'left', halo: false, color: 'rgba(226,234,255,0.8)' }); A.text(ctx, b, cx0 + cw - cf, y, { size: cf, align: 'right', color: '#ffffff', halo: false }); });
          } else if (mode === 'meteor') {
            const k = st; const flash = k > 4.5 && k < 5.4 ? 1 - Math.abs(k - 4.9) * 2 : 0, dark = clamp((k - 5) / 3, 0, 0.85) * (k > 13 ? clamp(1 - (k - 13) / 4, 0.1, 1) : 1);
            const foto = A.REAL && peisaj();
            if (foto) {
              const um = clamp((k - 5) / 2, 0, 1), rev = clamp((k - 14) / 2.5, 0, 1); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = Math.max(0, um * (1 - rev * 0.72)); ctx.fillStyle = '#4a3a34'; ctx.fillRect(X0, -1400, X1 - X0, 2800); ctx.restore();
              if (um > 0) { ctx.fillStyle = 'rgba(94,80,72,' + 0.45 * um * (1 - rev * 0.8) + ')'; ctx.fillRect(X0, -1400, X1 - X0, 2800); }
            }
            if (!foto) land(t, dark); if (!foto) flora(t, false, k < 5 ? 1 : clamp(1 - (k - 5) / 2, k > 14 ? 0 : 0.25, 1) * (k > 14 ? 0 : 1));
            if (k < 5) { for (let i = 0; i < 3; i++) { const x = 200 + i * 260 + Math.sin(t * 0.3 + i) * 20, hh = [200, 70, 90][i]; A.groundShadow(ctx, x, 484, hh * 0.9, 9, 0.28); window.CreatureH(['sauropod', 'trike', 'stego'][i], ctx, x, 480, hh, t, { face: i % 2 ? 1 : -1, walk: 0.4 }); } window.CreatureH('ptero', ctx, 700 + Math.sin(t) * 40, 180, 50, t, {}); }
            /* asteroidul, cu dâra de foc */
            if (k > 1.5 && k < 4.8) {
              const u = (k - 1.5) / 3.3, mx = lerp(1100, 560, u), my = lerp(-80, 470, u), r = 12 + u * 14, L = 260 * (0.5 + u * 0.5), dx = 540 / 771, dy = -550 / 771, nx = -dy, ny = dx;
              const tg = ctx.createLinearGradient(mx, my, mx + dx * L, my + dy * L); tg.addColorStop(0, 'rgba(255,244,200,0.95)'); tg.addColorStop(0.25, 'rgba(255,190,90,0.75)'); tg.addColorStop(0.65, 'rgba(240,120,50,0.3)'); tg.addColorStop(1, 'rgba(200,90,40,0)');
              ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(mx + nx * r * 1.05, my + ny * r * 1.05); ctx.quadraticCurveTo(mx + dx * L * 0.4 + nx * r * 0.9, my + dy * L * 0.4 + ny * r * 0.9, mx + dx * L, my + dy * L); ctx.quadraticCurveTo(mx + dx * L * 0.4 - nx * r * 0.9, my + dy * L * 0.4 - ny * r * 0.9, mx - nx * r * 1.05, my - ny * r * 1.05); ctx.closePath(); ctx.fill();
              for (let i = 0; i < 5; i++) { const q = ((t * 1.3 + i / 5) % 1); puff(ctx, mx + dx * L * (0.5 + q * 0.8) + nx * Math.sin(i * 2.3) * r, my + dy * L * (0.5 + q * 0.8) + ny * Math.sin(i * 2.3) * r, r * (0.8 + q * 1.4), '#8a7a70', 0.3 * (1 - q)); }
              asteroid(ctx, mx, my, r, t, -dx, -dy);
            }
            /* impactul: minge de foc, apoi un nor de praf care se întinde */
            if (k >= 4.8 && k < 9) {
              const u = clamp((k - 4.8) / 3, 0, 1), e = A.ease.out(u);
              ctx.save(); ctx.beginPath(); ctx.rect(X0, -1400, X1 - X0, 1400 + 476); ctx.clip();
              const fr = 60 + e * 330, fg = ctx.createRadialGradient(560, 470, 0, 560, 470, fr); fg.addColorStop(0, 'rgba(255,246,214,' + 0.95 * (1 - u) + ')'); fg.addColorStop(0.4, 'rgba(255,170,70,' + 0.8 * (1 - u) + ')'); fg.addColorStop(1, 'rgba(230,90,30,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(560, 470, fr, 0, TAU); ctx.fill();
              for (let i = 0; i < 22; i++) { const a = -Math.PI * (0.04 + 0.92 * (i / 21)), rr = e * (430 + (i % 3) * 70); puff(ctx, 560 + Math.cos(a) * rr * 1.25, 470 + Math.sin(a) * rr * 0.62, 34 + e * (46 + (i % 4) * 9), i % 2 ? '#6a5a50' : '#85736a', 0.62 * (1 - u * 0.45)); }
              for (let i = 0; i < 7; i++) puff(ctx, 560 + (i - 3) * 16 * e, 470 - e * (60 + i * 46), 30 + e * (30 + i * 8), '#5c4e46', 0.6 * (1 - u * 0.4));
              ctx.restore();
              /* craterul */
              ctx.fillStyle = 'rgba(40,28,22,' + 0.7 * Math.min(1, u * 4) + ')'; ctx.beginPath(); ctx.ellipse(560, 480, 90, 13, 0, 0, TAU); ctx.fill();
            } else if (k >= 9) { ctx.fillStyle = 'rgba(40,28,22,0.6)'; ctx.beginPath(); ctx.ellipse(560, 480, 90, 13, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(150,130,110,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(560, 480, 96, 15, 0, Math.PI, TAU); ctx.stroke(); }
            if (k > 6 && !foto) { ctx.fillStyle = 'rgba(60,50,45,' + dark * 0.6 + ')'; ctx.fillRect(X0, -1400, X1 - X0, 2800); }
            if (k > 9 && k < 14) { const a = clamp(Math.min(k - 9, 14 - k), 0, 1); for (let i = 0; i < 60; i++) { const y = ((i * 61 + t * (34 + (i % 5) * 7)) % 700) - 60, x = X0 + ((i * 197 + Math.sin(t * 0.7 + i) * 18 + 9000) % (X1 - X0)); ctx.fillStyle = 'rgba(236,238,246,' + 0.75 * a + ')'; ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3) * 0.7, 0, TAU); ctx.fill(); } ctx.fillStyle = 'rgba(232,236,244,' + 0.2 * a + ')'; ctx.fillRect(X0, 470, X1 - X0, 1400); }
            if (k > 14) { const a = clamp((k - 14) / 1.5, 0, 1); ctx.save(); ctx.globalAlpha = a; window.CreatureH('fern', ctx, 300, 486, 26, t, { seed: 1 }); window.CreatureH('fern', ctx, 700, 490, 34, t, { seed: 3 }); window.CreatureH('fern', ctx, 880, 484, 22, t, { seed: 4 }); window.CreatureH('fern', ctx, 150, 494, 30, t, { seed: 2 }); window.CreatureH('palm', ctx, 470, 500, 30, t, { seed: 5, v: 'cycad' }); A.groundShadow(ctx, 400, 487, 22, 4, 0.3); window.CreatureH('mouse', ctx, 400, 485, 22, t, { walk: 1 }); window.CreatureH('bird', ctx, 600 + Math.sin(t) * 30, 300, 40, t, { v: 'archae' }); ctx.restore(); }
            if (flash > 0) { ctx.fillStyle = 'rgba(255,240,200,' + flash + ')'; ctx.fillRect(X0, -1400, X1 - X0, 2800); }
            const cap = k < 1.5 ? 'Dinozaurii trăiesc liniștiți…' : k < 4.8 ? 'Un asteroid uriaș se apropie!' : k < 9 ? 'Bum! Praful acoperă cerul' : k < 14 ? 'Se face întuneric și frig, ani la rând' : 'Mamiferele mici și păsările au supraviețuit!';
            A.label(ctx, cap, 500, narrow ? 60 - F : 60, { size: narrow ? F : fsz(20), bg: LB });
          } else {
            /* terenul din jurul săpăturii (văzut de sus) */
            const sg = ctx.createLinearGradient(0, 0, 0, 600); sg.addColorStop(0, '#b99a68'); sg.addColorStop(1, '#a3835a'); ctx.fillStyle = sg; ctx.fillRect(X0, -1400, X1 - X0, 3400);
            for (let i = 0; i < 60; i++) { const x = -900 + (i * 397) % 2800, y = -500 + (i * 211) % 1700; ctx.fillStyle = i % 2 ? 'rgba(255,236,196,0.13)' : 'rgba(90,62,34,0.12)'; ctx.beginPath(); ctx.ellipse(x, y, 40 + (i % 5) * 16, 14 + (i % 4) * 6, (i % 7) * 0.4, 0, TAU); ctx.fill(); }
            for (let i = 0; i < 40; i++) { const x = -900 + (i * 523) % 2800, y = -500 + (i * 331) % 1700, s = 3 + (i % 4) * 1.6; if (x > 20 && x < 980 && y > 50 && y < 590) continue; ctx.fillStyle = 'rgba(60,40,22,0.3)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 2.5, s * 1.2, s * 0.8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = i % 3 ? '#c8bca4' : '#9a8e78'; ctx.beginPath(); ctx.ellipse(x, y, s * 1.2, s * 0.8, 0, 0, TAU); ctx.fill(); }
            /* marginile gropii: straturile de sol, în trepte */
            const band = (m, col) => { A.roundRectPath(ctx, 60 - m, 90 - m, PW + 2 * m, PH + 2 * m, m * 0.6 + 2); const g = ctx.createLinearGradient(60 - m, 90 - m, 60 + PW + m, 90 + PH + m); g.addColorStop(0, sh(col, -0.22)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, 0.16)); ctx.fillStyle = g; ctx.fill(); };
            ctx.fillStyle = 'rgba(50,32,16,0.25)'; A.roundRectPath(ctx, 24, 56, PW + 76, PH + 76, 22); ctx.fill();
            band(30, '#5a4028'); band(21, '#b0703c'); band(12, '#c9a468'); band(5, '#8f8676');
            ctx.drawImage(bedTex(), 60, 90, PW, PH);
            /* fosila de dedesubt (alta la fiecare groapă nouă) */
            ctx.drawImage(fosTex(fos), 60, 90, PW, PH);
            /* nisipul: grila de 40×22 devine o mască netedă peste textura de nisip */
            if (!this._s) { const sc = mk(SW, SH), mc = mk(GW, GH); this._s = { sc: sc, sx: sc.getContext('2d'), mc: mc, mx: mc.getContext('2d'), img: mc.getContext('2d').createImageData(GW, GH) }; }
            const S = this._s, dd = S.img.data;
            let left = 0; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const a = sand[j * GW + i]; left += a; const q = (j * GW + i) * 4; dd[q] = dd[q + 1] = dd[q + 2] = 255; dd[q + 3] = Math.round(clamp(a, 0, 1) * 255); }
            S.mx.putImageData(S.img, 0, 0);
            S.sx.globalCompositeOperation = 'copy'; S.sx.drawImage(sandTex(), 0, 0); S.sx.globalCompositeOperation = 'destination-in'; S.sx.imageSmoothingEnabled = true; S.sx.imageSmoothingQuality = 'high'; S.sx.drawImage(S.mc, 0, 0, GW, GH, -SW / GW / 2, -SH / GH / 2, SW + SW / GW, SH + SH / GH);
            ctx.save(); ctx.globalAlpha = 0.3; ctx.drawImage(S.sc, 104, 125, SW, SH); ctx.restore();          // umbra stratului de nisip
            ctx.drawImage(S.sc, 100, 120, SW, SH);
            /* umbra pereților gropii (lumina vine din stânga-sus) */
            const s1 = ctx.createLinearGradient(0, 90, 0, 128); s1.addColorStop(0, 'rgba(30,18,8,0.5)'); s1.addColorStop(1, 'rgba(30,18,8,0)'); ctx.fillStyle = s1; ctx.fillRect(60, 90, PW, 38);
            const s2 = ctx.createLinearGradient(60, 0, 94, 0); s2.addColorStop(0, 'rgba(30,18,8,0.45)'); s2.addColorStop(1, 'rgba(30,18,8,0)'); ctx.fillStyle = s2; ctx.fillRect(60, 90, 34, PH);
            /* țăruși și sfoară care marchează săpătura */
            ctx.strokeStyle = 'rgba(250,246,232,0.85)'; ctx.lineWidth = 1.6; ctx.strokeRect(38, 68, PW + 44, PH + 44);
            for (const [px, py] of [[38, 68], [38 + PW + 44, 68], [38, 68 + PH + 44], [38 + PW + 44, 68 + PH + 44]]) { ctx.fillStyle = 'rgba(40,26,12,0.35)'; ctx.beginPath(); ctx.ellipse(px + 4, py + 5, 7, 4, 0, 0, TAU); ctx.fill(); A.sphere(ctx, px, py, 6, '#c98a4a', { rim: false }); }
            const pct = 1 - left / (GW * GH);
            if (pct > 0.7 && !found) { found = 1; api.say('<b>🎉 Ai găsit: ' + FOS[fos].n + '!</b> ' + FOS[fos].t); }
            /* pensula */
            BR.x = A.damp(BR.x, BR.tx, 22, dt); BR.y = A.damp(BR.y, BR.ty, 22, dt); BR.act = Math.max(0, BR.act - dt * 2.5);
            ctx.fillStyle = 'rgba(30,18,8,0.22)'; ctx.beginPath(); ctx.ellipse(BR.x + 10, BR.y + 8, 22, 7, 0.5, 0, TAU); ctx.fill();
            brush(ctx, BR.x, BR.y, 0.62 + Math.sin(t * 16) * 0.13 * BR.act + (BR.used ? 0 : Math.sin(t * 1.4) * 0.04));
            A.label(ctx, pct > 0.7 ? 'Ai găsit: ' + FOS[fos].n + '!' : 'Freacă cu degetul ca să sapi · ' + Math.round(pct * 100) + '%', 500, narrow ? 40 - F : 34, { size: narrow ? F : fsz(18), bg: LB, color: pct > 0.7 ? '#ffe08a' : undefined });
          }
          ctx.restore();
        }
      };
    }
  });
})();
