/* ============================================================
   PEOPLE — oameni moderni, îmbrăcați, ilustrați realist (global People)
   Același stil ca în Creatures / fața copilului din „Digestia”: volum prin
   gradient (lumină din stânga-sus), contur mai închis decât umplerea,
   ochi care clipesc și privesc, membre cu articulații, respirație ușoară.

   People.draw(ctx, x, y, h, t, opts) → poziții (în coordonatele apelantului)
     (x, y) = punctul de pe sol dintre tălpi · h = înălțimea omului în picioare, în px · t = timpul (secunde)

   opts (toate opționale):
     age        'baby' | 'toddler' | 'child' | 'teen' | 'adult' | 'elder'  SAU un număr de ani (0…90);
                proporțiile cap/trunchi/picioare se schimbă lin cu vârsta (bebeluș = cap 1/4, adult = 1/7,5)
     pose       'stand' | 'walk' | 'wave' | 'sit' | 'float' | 'push'        (implicit 'stand')
     flip       true → oglindit (privește / merge spre stânga)
     turn       0 = din față … 1 = din profil trei-sferturi, spre dreapta (implicit după poză: walk/push/sit ≈ 0.8)
     phase      faza mersului (radiani) pentru 'walk' / 'push'; implicit t * cadență
     look       direcția privirii: număr -1…1 (stânga…dreapta) sau [gx, gy]; implicit privește blând în jur
     skin, hair, shirt, pants, shoes, iris     culori (#hex)
     hairStyle  'short' | 'side' | 'long' | 'bob' | 'pony' | 'bun' | 'curly' | 'buzz' | 'thin' | 'baby' | 'bald'
     sleeve     'short' | 'long' · shorts: true (pantaloni scurți) · skirt: true (fustă) · romper: true (salopetă de bebeluș)
     glasses, beard (0…1), cane (baston în mâna R), mouth: 'smile' | 'neutral' | 'open' | 'effort', smile: -1…1
     eyes       0…1 = cât de deschiși sunt ochii (implicit: clipit automat) · seed = decalaj pentru clipit/legănat
     shadow     true → umbră de contact pe sol · alpha
     — unghiuri explicite (radiani; 0 = în jos, + = spre dreapta ecranului / înainte, π = în sus):
     armL, armR     unghiul brațului (umăr → cot)        elbowL, elbowR  îndoirea cotului (antebraț = braț + cot)
     legL, legR     unghiul coapsei (șold → genunchi)     kneeL, kneeR    îndoirea genunchiului (gambă = coapsă + genunchi)
     footL, footR   rotirea labei piciorului · lean = aplecarea trunchiului (+ = înainte) · headTilt · rot = rotirea întregului corp
                (L = membrul din stânga ecranului; când omul e întors, L e cel din spate, R cel din față)
     — ținte (cinematică inversă, în coordonatele apelantului; au prioritate față de unghiuri):
     reachL, reachR  [x, y] unde să ajungă mâna (ghidon, frânghie, mâner)
     stepL, stepR    [x, y] unde să ajungă glezna/talpa (pedală); folosește-le cu anchor 'seat' sau 'hip'
     gripL, gripR    true → pumn strâns · openL, openR → palmă deschisă
     anchor     ce punct al corpului stă în (x, y): 'feet' (implicit) | 'seat' (sub șezut; implicit la 'sit')
                | 'hip' (centrul bazinului; implicit la 'float') | 'head' (creștetul)

   Returnează { head:{x,y,r}, top, chin, mouth, neck, chest, hip, seat, shoulderL, shoulderR, elbowL, elbowR,
                handL, handR, kneeL, kneeR, footL, footR, ground, h } — fiecare punct e {x, y} pe canvas.
   People.head(ctx, x, y, r, t, opts) desenează doar capul (centru x,y; raza r). People.AGES, People.SKIN, People.HAIR = palete.
   Nu lasă starea ctx modificată. Toți oamenii sunt îmbrăcați.
   ============================================================ */
(function () {
  const A = window.Art, K = window.Creatures, TAU = Math.PI * 2, PI = Math.PI;
  const clamp = A.clamp, lerp = A.lerp, sh = K.shade, mix = K.mix, rgba = K.rgba;
  const ink = (c) => sh(c, -0.45);
  const AGES = { baby: 0.5, toddler: 2, child: 6, teen: 14, adult: 30, elder: 72 };
  const SKIN = ['#f0bd98', '#f6d2b4', '#dba77c', '#b9805a', '#8a5a3c'];
  const HAIR = ['#5a3824', '#2a1c14', '#8a5a2c', '#d8b060', '#a8452a', '#d9d9de'];
  /* proporții (fracțiuni din înălțime) după vârsta în ani:
     vârstă, cap, picior (șold→talpă), jumătate umeri, jumătate bazin, raza coapsei, raza brațului, gât */
  const TAB = [
    [0, 0.258, 0.27, 0.118, 0.100, 0.056, 0.040, 0.004],
    [1, 0.242, 0.31, 0.114, 0.095, 0.051, 0.037, 0.006],
    [3, 0.216, 0.375, 0.108, 0.088, 0.045, 0.033, 0.010],
    [6, 0.192, 0.42, 0.108, 0.084, 0.042, 0.030, 0.014],
    [12, 0.168, 0.455, 0.108, 0.086, 0.042, 0.029, 0.020],
    [18, 0.150, 0.47, 0.120, 0.092, 0.045, 0.031, 0.024],
    [40, 0.148, 0.47, 0.124, 0.098, 0.048, 0.033, 0.024],
    [75, 0.152, 0.455, 0.118, 0.098, 0.046, 0.031, 0.020]];
  function props(ay) {
    let i = 1; while (i < TAB.length - 1 && ay > TAB[i][0]) i++;
    const a = TAB[i - 1], b = TAB[i], k = clamp((ay - a[0]) / (b[0] - a[0]), 0, 1), v = (j) => lerp(a[j], b[j], k);
    const P = { headH: v(1), leg: v(2), sw: v(3), hw: v(4), thR: v(5), arR: v(6), neck: v(7) };
    P.torso = 1 - P.headH - P.neck - P.leg; P.ankle = 0.034; P.th = (P.leg - P.ankle) * 0.5; P.shin = P.th;
    P.arm = Math.min(P.torso, 0.2 + P.leg * 0.33); P.ua = P.arm * 0.52; P.fa = P.arm * 0.48; P.hand = P.arm * 0.19;
    P.kid = clamp(1 - (ay - 6) / 12, 0, 1); P.baby = clamp(1 - ay / 2.5, 0, 1); P.old = clamp((ay - 55) / 20, 0, 1); P.ay = ay;
    return P;
  }

  /* ---------- forme de bază ---------- */
  function capsule(ctx, ax, ay, bx, by, ra, rb) {
    const th = Math.atan2(by - ay, bx - ax);
    ctx.beginPath(); ctx.arc(ax, ay, ra, th + PI / 2, th - PI / 2); ctx.arc(bx, by, rb, th - PI / 2, th + PI / 2); ctx.closePath();
  }
  function segFill(ctx, s) {
    const dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy) || 1e-6; let nx = -dy / L, ny = dx / L; if (nx + ny > 0) { nx = -nx; ny = -ny; }
    const mx = (s[0] + s[2]) / 2, my = (s[1] + s[3]) / 2, r = Math.max(s[4], s[5]), c = s[6];
    const g = ctx.createLinearGradient(mx + nx * r, my + ny * r, mx - nx * r, my - ny * r);
    g.addColorStop(0, sh(c, 0.16)); g.addColorStop(0.45, c); g.addColorStop(1, sh(c, -0.26));
    capsule(ctx, s[0], s[1], s[2], s[3], s[4], s[5]); ctx.fillStyle = g; ctx.fill();
  }
  /* lanț de segmente [ax, ay, bx, by, ra, rb, culoare] cu un singur contur comun (articulații curate) */
  function chain(ctx, segs, lw) {
    for (const s of segs) { capsule(ctx, s[0], s[1], s[2], s[3], s[4], s[5]); ctx.strokeStyle = ink(s[6]); ctx.lineWidth = lw * 2; ctx.stroke(); }
    for (const s of segs) segFill(ctx, s);
  }
  const dir = (a) => [Math.sin(a), Math.cos(a)];
  /* cinematică inversă cu două oase: S = articulația de sus, T = ținta; întoarce [mijloc, capăt] */
  function ik(S, T, a, b, pick) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 1e-6; const ux = dx / d, uy = dy / d;
    d = clamp(d, Math.abs(a - b) + 1e-4, a + b - 1e-4);
    const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), al = Math.acos(ca), sn = Math.sin(al);
    const e1 = [S[0] + a * (ux * ca - uy * sn), S[1] + a * (uy * ca + ux * sn)], e2 = [S[0] + a * (ux * ca + uy * sn), S[1] + a * (uy * ca - ux * sn)];
    return [pick(e1, e2), [S[0] + ux * d, S[1] + uy * d]];
  }

  /* ---------- capul (unități = raza capului; centrul = 0,0) ---------- */
  function headShape(ctx) {
    ctx.beginPath(); A.smoothPath(ctx, [[0, -1.0], [0.6, -0.88], [0.9, -0.44], [0.93, 0.04], [0.85, 0.44], [0.64, 0.79], [0.32, 0.98], [0, 1.03], [-0.32, 0.98], [-0.64, 0.79], [-0.85, 0.44], [-0.93, 0.04], [-0.9, -0.44], [-0.6, -0.88]], true);
  }
  const TIPS = {
    short: [[0.86, -0.06], [0.83, -0.3], [0.64, -0.44], [0.47, -0.4], [0.3, -0.49], [0.12, -0.44], [-0.06, -0.52], [-0.26, -0.47], [-0.47, -0.55], [-0.68, -0.46], [-0.84, -0.26], [-0.9, 0.06]],
    side: [[0.9, -0.12], [0.86, -0.42], [0.6, -0.66], [0.2, -0.6], [-0.25, -0.74], [-0.62, -0.62], [-0.84, -0.36], [-0.9, 0.06]],
    back: [[0.9, -0.1], [0.84, -0.46], [0.55, -0.72], [0, -0.8], [-0.55, -0.72], [-0.84, -0.46], [-0.9, 0.06]]
  };
  function capTop(ctx, p) { ctx.moveTo(-0.9, 0.06); ctx.bezierCurveTo(-1.04, -0.42, -0.86, -0.98 * p, -0.32, -1.1 * p); ctx.bezierCurveTo(0.12, -1.18 * p, 0.78, -1.06 * p, 0.97, -0.5); ctx.bezierCurveTo(1.03, -0.3, 0.98, -0.06, 0.92, 0.06); }
  function capPath(ctx, tips, p) {
    ctx.beginPath(); capTop(ctx, p);
    for (let i = 0; i < tips.length; i++) { const q = tips[i], r = i ? tips[i - 1] : [0.92, 0.06]; ctx.quadraticCurveTo((q[0] + r[0]) / 2 + 0.03, Math.min(q[1], r[1]) - 0.06, q[0], q[1]); }
    ctx.closePath();
  }
  function hairGrad(ctx, col) { const g = ctx.createLinearGradient(-0.6, -1.1, 0.7, 0.3); g.addColorStop(0, sh(col, 0.24)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, -0.35)); return g; }
  const STYLE_TIPS = { short: 'short', bob: 'short', curly: 'short', side: 'side', long: 'side', buzz: 'back', pony: 'back', bun: 'back', baby: 'back' };
  /* părul din spatele capului (se desenează înaintea trunchiului) */
  function hairBack(ctx, F) {
    const st = F.style, col = F.hair; if (st !== 'long' && st !== 'bob' && st !== 'pony' && st !== 'bun') return;
    ctx.beginPath();
    if (st === 'long') { ctx.moveTo(-1.0, -0.3); ctx.bezierCurveTo(-1.16, 0.6, -1.2, 1.4, -0.98, 1.95); ctx.quadraticCurveTo(0, 2.2, 0.98, 1.95); ctx.bezierCurveTo(1.2, 1.4, 1.16, 0.6, 1.0, -0.3); }
    else if (st === 'bob') { ctx.moveTo(-1.02, -0.3); ctx.bezierCurveTo(-1.22, 0.4, -1.16, 0.98, -0.8, 1.1); ctx.lineTo(0.8, 1.1); ctx.bezierCurveTo(1.16, 0.98, 1.22, 0.4, 1.02, -0.3); }
    else if (st === 'pony') { ctx.moveTo(0.5, -0.98); ctx.bezierCurveTo(1.5, -1.05, 1.6, 0.2, 1.22, 0.95); ctx.bezierCurveTo(1.18, 0.3, 1.1, -0.4, 0.6, -0.6); }
    else { ctx.arc(0, -1.14, 0.36, 0, TAU); }
    ctx.closePath(); ctx.fillStyle = hairGrad(ctx, sh(col, -0.12)); ctx.fill(); ctx.strokeStyle = ink(col); ctx.lineWidth = F.L; ctx.stroke();
    if (st === 'pony') { ctx.fillStyle = '#e8506a'; ctx.beginPath(); ctx.ellipse(0.72, -0.86, 0.1, 0.16, 0.5, 0, TAU); ctx.fill(); }
  }
  function hairFront(ctx, F) {
    const st = F.style, col = F.hair, L = F.L; if (st === 'bald') return;
    if (st === 'thin') {
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.93, 0.12); ctx.quadraticCurveTo(sg * 1.04, -0.42, sg * 0.72, -0.82); ctx.quadraticCurveTo(sg * 0.66, -0.42, sg * 0.82, 0.04); ctx.closePath(); ctx.fillStyle = hairGrad(ctx, col); ctx.fill(); ctx.strokeStyle = rgba(ink(col), 0.7); ctx.lineWidth = L * 0.7; ctx.stroke(); }
      ctx.strokeStyle = rgba(col, 0.75); ctx.lineWidth = 0.03; ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(i * 0.2 - 0.1, -0.9); ctx.quadraticCurveTo(i * 0.22, -1.06, i * 0.24 + 0.14, -0.95); } ctx.stroke(); return;
    }
    const tips = TIPS[STYLE_TIPS[st] || 'short'], puff = st === 'buzz' || st === 'baby' ? 0.94 : st === 'curly' ? 1.04 : 1;
    ctx.save(); if (st === 'baby') ctx.globalAlpha *= 0.55; if (st === 'buzz') ctx.globalAlpha *= 0.88;
    capPath(ctx, tips, puff); ctx.fillStyle = hairGrad(ctx, col); ctx.fill(); ctx.strokeStyle = rgba(sh(col, -0.4), 0.5); ctx.lineWidth = L * 0.6; ctx.stroke();
    ctx.beginPath(); capTop(ctx, puff); ctx.strokeStyle = ink(col); ctx.lineWidth = L; ctx.stroke();
    ctx.restore();
    if (st === 'baby') { ctx.strokeStyle = sh(col, -0.1); ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(-0.1, -0.98); ctx.quadraticCurveTo(0.0, -1.2, 0.2, -1.1); ctx.moveTo(0.05, -0.97); ctx.quadraticCurveTo(0.2, -1.12, 0.1, -1.2); ctx.stroke(); return; }
    if (st === 'buzz') return;
    if (st === 'curly') {
      const g = hairGrad(ctx, col);
      for (let i = 0; i <= 12; i++) { const a = PI * (1.02 + 0.96 * i / 12), cx = Math.cos(a) * 0.93 + 0.03, cy = Math.sin(a) * 1.0 - 0.12; ctx.beginPath(); ctx.arc(cx, cy, 0.2, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(ink(col), 0.5); ctx.lineWidth = L * 0.6; ctx.beginPath(); ctx.arc(cx, cy, 0.2, a - 1.5, a + 1.5); ctx.stroke(); }
      for (let i = 0; i < 8; i++) { const cx = -0.72 + i * 0.2, cy = -0.52 + Math.sin(i * 2.3) * 0.05; ctx.beginPath(); ctx.arc(cx, cy, 0.15, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(ink(col), 0.4); ctx.beginPath(); ctx.arc(cx, cy, 0.15, 0.3, 2.6); ctx.stroke(); }
      return;
    }
    /* șuvițe și luciu blând */
    ctx.save(); capPath(ctx, tips, puff); ctx.clip();
    ctx.strokeStyle = 'rgba(255,236,210,0.16)'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.arc(0.05, -0.2, 0.78, -2.6, -1.75); ctx.stroke();
    const px = st === 'side' || st === 'long' ? -0.3 : 0.18;
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? rgba(sh(col, 0.35), 0.4) : rgba(sh(col, -0.5), 0.5); ctx.lineWidth = pass ? 0.014 : 0.02; ctx.beginPath();
      for (let i = 1; i < tips.length - 1; i++) { const q = tips[i], o = pass ? 0.05 : -0.02; ctx.moveTo(px + o, -1.06); ctx.quadraticCurveTo(q[0] * 0.75 + o, -0.95 + q[1] * 0.1, q[0] + o * 0.5, q[1] - 0.04); }
      ctx.stroke();
    }
    ctx.restore();
    if (st === 'long') for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.84, -0.4); ctx.bezierCurveTo(sg * 1.06, 0.1, sg * 1.04, 0.7, sg * 0.86, 1.25); ctx.bezierCurveTo(sg * 0.8, 0.7, sg * 0.84, 0.2, sg * 0.7, -0.38); ctx.closePath(); ctx.fillStyle = hairGrad(ctx, col); ctx.fill(); ctx.strokeStyle = rgba(ink(col), 0.6); ctx.lineWidth = L * 0.7; ctx.stroke(); }
  }
  /* fața. F = { skin, hair, iris, lips, kid, baby, old, turn, gx, gy, open, mouth, smile, style, glasses, beard, L, px } */
  function face(ctx, F) {
    const skin = F.skin, inkS = ink(skin), L = F.L, tr = F.turn, kid = F.kid, baby = F.baby, old = F.old;
    const fx = tr * 0.22, ey = lerp(-0.06, 0.03, kid) + 0.1 * baby, es = lerp(0.8, 1, kid) + 0.06 * baby;
    const ym = lerp(0.6, 0.56, kid), ny = lerp(0.05, 0, kid) + 0.04 * baby, shd = '#9a5a48';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const ear = (sg, x) => {
      ctx.save(); ctx.translate(x, 0.14 + ey * 0.5);
      ctx.beginPath(); ctx.ellipse(0, 0, 0.15, 0.22, sg * 0.18, 0, TAU);
      const eg = ctx.createRadialGradient(-sg * 0.03, -0.05, 0.02, 0, 0, 0.24); eg.addColorStop(0, sh(skin, 0.05)); eg.addColorStop(1, sh(skin, -0.2));
      ctx.fillStyle = eg; ctx.fill(); ctx.strokeStyle = inkS; ctx.lineWidth = L; ctx.stroke();
      if (F.px > 9) { ctx.strokeStyle = rgba('#8a4a3a', 0.45); ctx.lineWidth = L * 0.9; ctx.beginPath(); ctx.ellipse(sg * 0.01, 0, 0.075, 0.13, 0, -PI / 2, PI / 2, sg < 0); ctx.stroke(); }
      ctx.restore();
    };
    if (tr < 0.3) { ear(-1, -0.9); ear(1, 0.9); }
    headShape(ctx);
    const hg = ctx.createRadialGradient(-0.32, -0.38, 0.08, -0.05, 0.05, 1.25); hg.addColorStop(0, sh(skin, 0.14)); hg.addColorStop(0.55, skin); hg.addColorStop(1, sh(skin, -0.2));
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = inkS; ctx.lineWidth = L; ctx.stroke();
    if (F.px < 2.6) return;
    if (F.px < 7) {                                  /* om mic pe ecran: față simplă, curată */
      const open = clamp(F.open, 0, 1);
      ctx.fillStyle = '#2a1a12'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sg * 0.34 * (sg > 0 ? 1 - 0.3 * tr : 1), ey + 0.02, 0.085, 0.02 + 0.09 * open, 0, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = rgba('#8a3a30', 0.85); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(fx - 0.17, ym - 0.03); ctx.quadraticCurveTo(fx, ym + 0.07 * F.smile + 0.01, fx + 0.17, ym - 0.03); ctx.stroke();
      if (tr >= 0.3) ear(-1, -0.9 + tr * 0.34);
      return;
    }
    ctx.save(); headShape(ctx); ctx.clip();
    for (const sg of [-1, 1]) { const cx = fx + sg * 0.5, cg = ctx.createRadialGradient(cx, 0.4, 0.02, cx, 0.4, 0.3), a = 0.1 + 0.12 * kid; cg.addColorStop(0, 'rgba(232,118,108,' + a + ')'); cg.addColorStop(1, 'rgba(232,118,108,0)'); ctx.fillStyle = cg; ctx.fillRect(cx - 0.32, 0.08, 0.64, 0.64); }
    const jg = ctx.createLinearGradient(0, 0.7, 0, 1.05); jg.addColorStop(0, 'rgba(120,60,45,0)'); jg.addColorStop(1, 'rgba(120,60,45,0.18)'); ctx.fillStyle = jg; ctx.fillRect(-1, 0.7, 2, 0.4);
    if (tr > 0.05) { const tg = ctx.createLinearGradient(-1, 0, -0.3, 0); tg.addColorStop(0, 'rgba(120,60,45,' + 0.16 * tr + ')'); tg.addColorStop(1, 'rgba(120,60,45,0)'); ctx.fillStyle = tg; ctx.fillRect(-1, -1, 0.7, 2.1); }
    /* barba (în culoarea părului), sub piele-umbră */
    if (F.beard > 0.02) {
      const bc = F.hair, ba = clamp(F.beard, 0, 1);
      ctx.save(); ctx.globalAlpha *= ba; ctx.beginPath(); ctx.moveTo(-1, 0.1); ctx.quadraticCurveTo(fx - 0.62, 0.42, fx - 0.3, ym - 0.14); ctx.quadraticCurveTo(fx, ym - 0.2, fx + 0.3, ym - 0.14); ctx.quadraticCurveTo(fx + 0.62, 0.42, 1, 0.1); ctx.lineTo(1, 1.2); ctx.lineTo(-1, 1.2); ctx.closePath();
      const bg = ctx.createLinearGradient(-0.6, 0.2, 0.6, 1.0); bg.addColorStop(0, sh(bc, 0.12)); bg.addColorStop(1, sh(bc, -0.3)); ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = rgba(sh(bc, -0.45), 0.4); ctx.lineWidth = 0.014; ctx.beginPath(); for (let i = -6; i <= 6; i++) { const bx = fx + i * 0.12; ctx.moveTo(bx, 0.62 + Math.abs(i) * 0.012); ctx.lineTo(bx + i * 0.012, 0.86 - Math.abs(i) * 0.03); } ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    /* nasul */
    ctx.save(); ctx.translate(fx * 1.3, ny + ey * 0.4); const nl = 1 + 0.35 * (1 - kid);
    ctx.strokeStyle = rgba(shd, 0.3 + 0.25 * tr); ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0.07 + tr * 0.03, 0.27 - 0.23 * nl); ctx.quadraticCurveTo(0.1 + tr * 0.06, 0.16, 0.11 + tr * 0.04, 0.25); ctx.stroke();
    const ng = ctx.createRadialGradient(-0.02, 0.23, 0, -0.02, 0.23, 0.08); ng.addColorStop(0, 'rgba(255,236,224,0.3)'); ng.addColorStop(1, 'rgba(255,236,224,0)'); ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(-0.02, 0.23, 0.08, 0, TAU); ctx.fill();
    ctx.strokeStyle = rgba('#8a4a3a', 0.45); ctx.lineWidth = 0.025;
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 0.075, 0.28, 0.04, sg > 0 ? -1.2 : PI - 1.4, sg > 0 ? 1.4 : PI + 1.2); ctx.stroke(); ctx.fillStyle = 'rgba(100,44,40,0.7)'; ctx.beginPath(); ctx.ellipse(sg * 0.05, 0.31, 0.026, 0.014, sg * 0.35, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(140,70,55,0.12)'; ctx.beginPath(); ctx.ellipse(0.01, 0.37, 0.09, 0.025, 0, 0, TAU); ctx.fill();
    ctx.restore();
    /* ochii */
    const effort = F.mouth === 'effort', open = clamp(F.open, 0, 1) * (1 - 0.22 * Math.max(0, F.gy)) * (effort ? 0.72 : 1) * (1 - 0.18 * old), IR = F.iris;
    for (const sg of [-1, 1]) {
      const exx = fx + sg * 0.36 * (sg > 0 ? 1 - 0.3 * tr : 1 - 0.08 * tr);
      ctx.save(); ctx.translate(exx, ey); ctx.scale(es * (sg > 0 ? 1 - 0.28 * tr : 1), es);
      const ix = -sg * 0.15, ox = sg * 0.18, up = lerp(0.05, -0.16, open), lo = 0.1;
      const eyePath = () => { ctx.beginPath(); ctx.moveTo(ix, 0.02); ctx.bezierCurveTo(ix + sg * 0.06, up, ox - sg * 0.1, up, ox, -0.005); ctx.bezierCurveTo(ox - sg * 0.08, lo, ix + sg * 0.07, lo, ix, 0.02); ctx.closePath(); };
      ctx.strokeStyle = rgba(shd, 0.3); ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(ix + sg * 0.02, -0.06); ctx.quadraticCurveTo(0, -0.22 + (1 - open) * 0.05, ox - sg * 0.01, -0.08); ctx.stroke();
      if (open > 0.08) {
        ctx.save(); eyePath(); ctx.fillStyle = '#f7f2ee'; ctx.fill(); ctx.clip();
        const irx = F.gx * 0.065, iry = 0.012 + F.gy * 0.035, ir = 0.085;
        const ig = ctx.createRadialGradient(irx, iry, 0.01, irx, iry, ir); ig.addColorStop(0, sh(IR, 0.25)); ig.addColorStop(0.55, IR); ig.addColorStop(0.9, sh(IR, -0.4)); ig.addColorStop(1, '#2a1a10');
        ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(irx, iry, ir, 0, TAU); ctx.fill();
        if (F.px > 22) { ctx.strokeStyle = rgba(sh(IR, 0.35), 0.5); ctx.lineWidth = 0.008; ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.moveTo(irx + Math.cos(a) * 0.045, iry + Math.sin(a) * 0.045); ctx.lineTo(irx + Math.cos(a) * 0.075, iry + Math.sin(a) * 0.075); } ctx.stroke(); }
        ctx.fillStyle = '#140b06'; ctx.beginPath(); ctx.arc(irx, iry, 0.037, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(irx - 0.03, iry - 0.032, 0.019, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(irx + 0.028, iry + 0.026, 0.009, 0, TAU); ctx.fill();
        const sg2 = ctx.createLinearGradient(0, up * 0.6, 0, 0.03); sg2.addColorStop(0, 'rgba(90,45,35,0.4)'); sg2.addColorStop(1, 'rgba(90,45,35,0)'); ctx.fillStyle = sg2; ctx.fillRect(-0.25, -0.2, 0.5, 0.25);
        ctx.restore();
        ctx.strokeStyle = rgba(shd, 0.4 + 0.3 * old); ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(ix + sg * 0.02, 0.04); ctx.bezierCurveTo(ix + sg * 0.08, lo + 0.01, ox - sg * 0.08, lo + 0.01, ox - sg * 0.01, 0.01); ctx.stroke();
      }
      ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(ix, 0.02); ctx.bezierCurveTo(ix + sg * 0.06, up, ox - sg * 0.1, up, ox, -0.005); ctx.stroke();
      if (F.px > 16) {
        ctx.lineWidth = 0.011; ctx.beginPath();
        for (let i = 0; i < 3; i++) { const k = 0.62 + i * 0.15, bx = lerp(ix, ox, k), by = up * 0.75 * (1 - Math.pow(2 * k - 1, 2)) + (open < 0.3 ? 0.03 : 0) - 0.004; ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + sg * 0.02, by - 0.018 * open - 0.006, bx + sg * 0.035, by - 0.022 * open); }
        ctx.stroke();
      }
      if (old > 0.15) { ctx.strokeStyle = rgba(shd, 0.4 * old); ctx.lineWidth = 0.014; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(ox + sg * 0.03, 0.01 + i * 0.03); ctx.lineTo(ox + sg * 0.11, 0.0 + i * 0.07); } ctx.moveTo(ix + sg * 0.03, 0.14); ctx.quadraticCurveTo(0, 0.2, ox - sg * 0.03, 0.13); ctx.stroke(); }
      /* sprânceana */
      const bl = -0.27 - 0.03 * Math.max(0, -F.gy) + (effort ? 0.04 : 0), tiltB = effort ? 0.05 : 0, bt = 1 + 0.5 * (1 - kid) - 0.4 * baby;
      ctx.beginPath(); ctx.moveTo(-sg * 0.17, bl + 0.04 + tiltB);
      ctx.quadraticCurveTo(sg * 0.02, bl - 0.07, sg * 0.21, bl + 0.02 - tiltB);
      ctx.quadraticCurveTo(sg * 0.02, bl - 0.07 + 0.035 * bt, -sg * 0.17, bl + 0.04 + tiltB + 0.035 * bt); ctx.closePath();
      ctx.fillStyle = rgba(mix(F.hair, '#6a4430', 0.35), 0.85 - 0.35 * baby); ctx.fill();
      ctx.restore();
    }
    /* riduri */
    if (old > 0.15) {
      ctx.strokeStyle = rgba(shd, 0.38 * old); ctx.lineWidth = 0.016; ctx.beginPath();
      for (let i = 0; i < 3; i++) { const yy = ey - 0.5 - i * 0.1; ctx.moveTo(fx - 0.42 + i * 0.05, yy); ctx.quadraticCurveTo(fx, yy - 0.035, fx + 0.42 - i * 0.05, yy); }
      for (const sg of [-1, 1]) { ctx.moveTo(fx + sg * 0.14, 0.34); ctx.quadraticCurveTo(fx + sg * 0.3, 0.46, fx + sg * 0.28, ym + 0.08); }
      ctx.stroke();
    }
    /* gura */
    ctx.save(); ctx.translate(fx * 1.15, 0);
    const mw = lerp(0.2, 0.17, kid) - 0.03 * baby, LIPS = F.lips, s = effort ? -0.25 : F.smile, op = F.mouth === 'open' ? 0.085 : effort ? 0.05 : F.mouth === 'smileOpen' ? 0.05 : 0;
    const cy = ym - 0.03 * s, my = ym + 0.035 * s;
    ctx.strokeStyle = rgba(shd, 0.18); ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.025, 0.37 + ny); ctx.lineTo(-0.03, my - 0.065); ctx.moveTo(0.03, 0.37 + ny); ctx.lineTo(0.035, my - 0.065); ctx.stroke();
    if (op > 0.004) {
      ctx.beginPath(); ctx.moveTo(-mw, cy); ctx.quadraticCurveTo(0, my - 0.02, mw, cy); ctx.quadraticCurveTo(0, my + op * 2.2 + 0.02, -mw, cy); ctx.closePath(); ctx.fillStyle = '#5a1e22'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#f6f1e8'; if (effort) ctx.fillRect(-mw, my - 0.05, mw * 2, 0.2); else ctx.fillRect(-mw * 0.7, my - 0.05, mw * 1.4, 0.055); if (effort) { ctx.strokeStyle = 'rgba(90,60,60,0.5)'; ctx.lineWidth = 0.01; ctx.beginPath(); ctx.moveTo(-mw, my + op * 0.6); ctx.lineTo(mw, my + op * 0.6); for (let i = -2; i <= 2; i++) { ctx.moveTo(i * mw * 0.36, my - 0.05); ctx.lineTo(i * mw * 0.36, my + 0.15); } ctx.stroke(); } ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(-mw, cy); ctx.bezierCurveTo(-mw * 0.6, cy - 0.04, -0.07, my - 0.075, -0.03, my - 0.06); ctx.quadraticCurveTo(0, my - 0.046, 0.03, my - 0.06); ctx.bezierCurveTo(0.07, my - 0.075, mw * 0.6, cy - 0.04, mw, cy); ctx.quadraticCurveTo(0, my + 0.012 - op * 0.3, -mw, cy); ctx.closePath();
    const ug = ctx.createLinearGradient(0, my - 0.07, 0, my); ug.addColorStop(0, sh(LIPS, -0.05)); ug.addColorStop(1, sh(LIPS, -0.2)); ctx.fillStyle = ug; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-mw * 0.92, cy + 0.004 + op * 0.5); ctx.quadraticCurveTo(0, my + 0.018 + op * 2.2, mw * 0.92, cy + 0.004 + op * 0.5); ctx.bezierCurveTo(mw * 0.6, my + 0.1 + op * 1.9, -mw * 0.6, my + 0.1 + op * 1.9, -mw * 0.92, cy + 0.004 + op * 0.5); ctx.closePath();
    const lg = ctx.createLinearGradient(0, my, 0, my + 0.1 + op); lg.addColorStop(0, sh(LIPS, 0.05)); lg.addColorStop(1, sh(LIPS, -0.12)); ctx.fillStyle = lg; ctx.fill();
    ctx.fillStyle = 'rgba(255,235,228,0.4)'; ctx.beginPath(); ctx.ellipse(-0.035, my + 0.05 + op * 1.8, 0.05, 0.015, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = ink(LIPS); ctx.lineWidth = 0.018; ctx.beginPath(); ctx.moveTo(-mw - 0.012, cy - 0.006); ctx.quadraticCurveTo(0, my + 0.016, mw + 0.012, cy - 0.006); if (op > 0.004) { ctx.moveTo(-mw, cy); ctx.quadraticCurveTo(0, my + op * 2.2 + 0.02, mw, cy); } ctx.stroke();
    ctx.fillStyle = 'rgba(140,70,60,0.14)'; ctx.beginPath(); ctx.ellipse(0, my + 0.17 + op, 0.1, 0.03, 0, 0, TAU); ctx.fill();
    if (F.beard > 0.3) { ctx.fillStyle = rgba(sh(F.hair, -0.1), clamp(F.beard, 0, 1)); ctx.beginPath(); ctx.moveTo(-mw - 0.06, cy + 0.01); ctx.quadraticCurveTo(-mw * 0.5, my - 0.14, 0, my - 0.085); ctx.quadraticCurveTo(mw * 0.5, my - 0.14, mw + 0.06, cy + 0.01); ctx.quadraticCurveTo(mw * 0.4, my - 0.07, 0, my - 0.045); ctx.quadraticCurveTo(-mw * 0.4, my - 0.07, -mw - 0.06, cy + 0.01); ctx.fill(); }
    ctx.restore();
    if (tr >= 0.3) {
      if (F.style !== 'bald' && F.style !== 'baby' && F.style !== 'buzz') { const bx = -0.9 + tr * 0.34; ctx.beginPath(); ctx.moveTo(-0.93, -0.5); ctx.lineTo(bx + 0.12, -0.5); ctx.quadraticCurveTo(bx + 0.02, -0.1, bx - 0.02, 0.36 + (F.style === 'thin' ? -0.1 : 0)); ctx.quadraticCurveTo(-0.9, 0.46, -0.93, 0.05); ctx.closePath(); ctx.fillStyle = sh(F.hair, -0.12); ctx.fill(); }
      ear(-1, -0.9 + tr * 0.34);
    }
    /* ochelarii */
    if (F.glasses) {
      ctx.strokeStyle = '#3d3a44'; ctx.lineWidth = 0.035; const gr = 0.2 * es + 0.05;
      const xl = fx - 0.36 * (1 - 0.08 * tr), xr = fx + 0.36 * (1 - 0.3 * tr), rr = gr * (1 - 0.25 * tr);
      ctx.fillStyle = 'rgba(200,225,255,0.12)'; ctx.beginPath(); ctx.ellipse(xl, ey + 0.02, gr, gr * 0.9, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(xr, ey + 0.02, rr, gr * 0.9, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(xl + gr, ey); ctx.quadraticCurveTo((xl + gr + xr - rr) / 2, ey - 0.05, xr - rr, ey); ctx.moveTo(xl - gr, ey); ctx.lineTo(-0.9 + tr * 0.3, ey - 0.02); if (tr < 0.3) { ctx.moveTo(xr + rr, ey); ctx.lineTo(0.9, ey - 0.02); } ctx.stroke();
    }
  }
  function makeFace(o, P, t, hrPx, hr) {
    const seed = o.seed || 0, ay = P.ay, old = P.old;
    let open = 1; if (o.eyes !== undefined) open = o.eyes; else { const per = 3.9 + (seed % 5) * 0.37, ph = ((t + seed * 1.73) % per + per) % per; if (ph < 0.17) open = 1 - Math.sin(PI * ph / 0.17); }
    let gx, gy; if (Array.isArray(o.look)) { gx = o.look[0]; gy = o.look[1]; } else if (typeof o.look === 'number') { gx = o.look; gy = 0; } else { gx = A.noise1(t * 0.22 + seed * 3.1) * 0.7; gy = 0.05 + A.noise1(t * 0.17 + 40 + seed) * 0.25; }
    const hairDef = mix('#5a3824', '#dcdce2', clamp((ay - 45) / 25, 0, 1));
    const style = o.hairStyle || (ay < 1.5 ? 'baby' : ay < 13 ? 'short' : ay < 62 ? 'side' : 'thin');
    return { skin: o.skin || SKIN[0], hair: o.hair || (ay < 1.5 ? '#b98c5e' : hairDef), iris: o.iris || '#6e4a2a', lips: o.lips || '#c7766c', kid: P.kid, baby: P.baby, old: old,
      turn: o._turn || 0, gx: clamp(gx, -1, 1), gy: clamp(gy, -1, 1), open: open, mouth: o.mouth || 'smile', smile: o.smile === undefined ? (o.mouth === 'neutral' ? 0.05 : 0.7) : o.smile,
      style: style, glasses: !!o.glasses, beard: o.beard === true ? 1 : (o.beard || 0), L: clamp(hrPx * 0.045, 0.9, 2.4) / hrPx, px: hrPx };
  }
  /* People.head — doar capul */
  function headOnly(ctx, x, y, r, t, o) {
    o = o || {}; const ay = typeof o.age === 'number' ? o.age : (AGES[o.age] !== undefined ? AGES[o.age] : 6), P = props(ay);
    const F = makeFace(Object.assign({ _turn: o.turn || 0 }, o), P, t || 0, r, r), wx = 0.9 + 0.1 * P.kid + 0.04 * P.baby, f = o.flip ? -1 : 1;
    ctx.save(); ctx.translate(x, y); if (o.tilt) ctx.rotate(o.tilt); ctx.scale(r * wx * f, r); hairBack(ctx, F); face(ctx, F); hairFront(ctx, F); ctx.restore();
  }

  /* ---------- pozele (unghiuri implicite) ---------- */
  function poseOf(pose, t, o, P) {
    const s0 = o.seed || 0, sway = Math.sin(t * 0.9 + s0) * 0.015;
    const D = { turn: 0, lean: 0, rot: 0, headTilt: 0, anchor: 'feet', armL: -0.13 + sway, elbowL: 0.2, armR: 0.13 + sway, elbowR: -0.2, legL: -0.035, kneeL: 0, legR: 0.035, kneeR: 0, footL: 0, footR: 0 };
    if (P.baby > 0.3) { D.armL -= 0.25 * P.baby; D.armR += 0.25 * P.baby; D.legL -= 0.05 * P.baby; D.legR += 0.05 * P.baby; }
    const tr = o.turn !== undefined ? o.turn : (pose === 'walk' || pose === 'push' ? 0.8 : pose === 'sit' ? 0.75 : 0);
    if (tr > 0.35 && pose !== 'float') { D.armL = 0.06 - sway; D.elbowL = 0.18; D.armR = -0.06 + sway; D.elbowR = 0.18; D.legL = -0.02; D.legR = 0.03; }
    D.turn = tr;
    if (pose === 'wave') { D.armR = 2.35; D.elbowR = 0.55 + Math.sin(t * 7 + s0) * 0.32; D.openR = true; D.headTilt = 0.04; }
    else if (pose === 'walk') {
      const ph = o.phase !== undefined ? o.phase : t * 5.2, s = Math.sin(ph), c = Math.cos(ph);
      D.legR = 0.44 * s; D.legL = -0.44 * s; D.kneeR = -(0.12 + 0.85 * Math.max(0, c)); D.kneeL = -(0.12 + 0.85 * Math.max(0, -c));
      D.armR = -0.38 * s; D.armL = 0.38 * s; D.elbowR = 0.3 + 0.2 * Math.max(0, -s); D.elbowL = 0.3 + 0.2 * Math.max(0, s); D.lean = 0.05; D.bob = -Math.abs(c) * 0.01;
    } else if (pose === 'push') {
      const ph = o.phase !== undefined ? o.phase : null, s = ph === null ? 1 : Math.sin(ph), c = ph === null ? 0 : Math.cos(ph);
      D.lean = 0.42; D.legR = 0.2 + 0.4 * s; D.legL = 0.2 - 0.4 * s - 0.35; D.kneeR = -(0.35 + 0.5 * Math.max(0, s) + 0.5 * Math.max(0, c)); D.kneeL = -(0.12 + 0.4 * Math.max(0, -s) + 0.5 * Math.max(0, -c));
      D.armR = 1.42; D.elbowR = 0.22; D.armL = 1.58; D.elbowL = 0.16; D.openR = D.openL = true; D.headTilt = -0.22;
    } else if (pose === 'sit') {
      D.anchor = 'seat'; D.legR = 1.5; D.kneeR = -1.45; D.legL = 1.42; D.kneeL = -1.36; D.armR = 0.42; D.elbowR = 0.85; D.armL = 0.34; D.elbowL = 0.9;
    } else if (pose === 'float') {
      const w = Math.sin(t * 0.7 + s0), w2 = Math.sin(t * 0.53 + 1 + s0);
      D.anchor = 'hip'; D.rot = Math.sin(t * 0.4 + s0) * 0.14; D.armL = -1.85 + w * 0.16; D.elbowL = -0.55 + w2 * 0.12; D.armR = 1.95 - w2 * 0.16; D.elbowR = 0.5 + w * 0.12;
      D.legL = -0.32 + w2 * 0.06; D.kneeL = 0.55 + w * 0.1; D.legR = 0.24 + w * 0.06; D.kneeR = -0.6 + w2 * 0.1; D.footL = -0.5; D.footR = 0.5; D.openL = D.openR = true;
    }
    if (P.old > 0.2 && pose === 'stand') { D.headTilt = 0.03 * P.old; }
    return D;
  }

  /* ---------- omul întreg ---------- */
  function draw(ctx, x, y, h, t, o) {
    o = o || {}; t = t || 0;
    const ay = typeof o.age === 'number' ? o.age : (AGES[o.age] !== undefined ? AGES[o.age] : 6), P = props(ay), pose = o.pose || 'stand';
    const D = poseOf(pose, t, o, P), g = (k) => o[k] !== undefined ? o[k] : D[k];
    const tr = clamp(D.turn, 0, 1), side = tr > 0.35, f = o.flip ? -1 : 1, lean = g('lean'), rot = (o.rot || 0) + D.rot, seed = o.seed || 0;
    const skin = o.skin || SKIN[0], romper = o.romper !== undefined ? o.romper : ay < 1.6;
    const shirt = o.shirt || (romper ? '#8fd0f0' : '#e8604f'), pants = romper ? shirt : (o.pants || '#3f5f9a'), shoes = o.shoes || (romper ? '#f4f1ea' : '#e9e6e0');
    const sleeve = o.sleeve || (romper || ay > 60 ? 'long' : 'short'), LW = clamp(h * 0.0065, 1, 2.6) / h;
    const br = Math.sin(t * 1.7 + seed * 2.1) * 0.0035;
    /* schelet, cu originea în centrul bazinului */
    const hwE = P.hw * (1 - 0.6 * tr), swE = P.sw * (1 - 0.45 * tr), hipY = D.bob || 0;
    const up = [Math.sin(lean), -Math.cos(lean)], rt = [Math.cos(lean), Math.sin(lean)];
    const hipL = [-hwE * 0.55, hipY], hipR = [hwE * 0.55, hipY], shC = [up[0] * (P.torso + br), hipY + up[1] * (P.torso + br)];
    const jo = swE - P.arR * 0.95, jd = P.arR * 1.05, shL = [shC[0] - rt[0] * jo - up[0] * jd, shC[1] - rt[1] * jo - up[1] * jd], shR = [shC[0] + rt[0] * jo - up[0] * jd, shC[1] + rt[1] * jo - up[1] * jd];
    const hr = P.headH / 2, ht = lean * 0.55 + g('headTilt'), hu = [Math.sin(ht), -Math.cos(ht)];
    const nb = [shC[0] + up[0] * P.neck, shC[1] + up[1] * P.neck], HC = [nb[0] + hu[0] * hr * 0.97, nb[1] + hu[1] * hr * 0.97];
    const legPts = (hp, a, k) => { const d1 = dir(a), kn = [hp[0] + d1[0] * P.th, hp[1] + d1[1] * P.th], d2 = dir(a + k); return [kn, [kn[0] + d2[0] * P.shin, kn[1] + d2[1] * P.shin]]; };
    let LL = legPts(hipL, g('legL'), g('kneeL')), LR = legPts(hipR, g('legR'), g('kneeR'));
    /* ancora */
    const anchor = o.anchor || D.anchor; let ax = 0, ay0 = 0;
    const solesY = () => Math.max(LL[1][1], LR[1][1]) + P.ankle;
    if (anchor === 'feet') ay0 = solesY(); else if (anchor === 'seat') ay0 = hipY + P.thR * 0.95; else if (anchor === 'head') { ax = HC[0] + hu[0] * hr; ay0 = HC[1] + hu[1] * hr * 1.05; } else ay0 = hipY;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const toC = (p) => { const qx = (p[0] - ax) * f * h, qy = (p[1] - ay0) * h; return { x: x + qx * cr - qy * sr, y: y + qx * sr + qy * cr }; };
    const toL = (p) => { const dx = p[0] - x, dy = p[1] - y, qx = dx * cr + dy * sr, qy = -dx * sr + dy * cr; return [qx / (f * h) + ax, qy / h + ay0]; };
    if (o.stepL) LL = ik(hipL, toL(o.stepL), P.th, P.shin, (a, b) => a[0] > b[0] ? a : b);
    if (o.stepR) LR = ik(hipR, toL(o.stepR), P.th, P.shin, (a, b) => a[0] > b[0] ? a : b);
    const armPts = (S, a, k) => { const d1 = dir(a), e = [S[0] + d1[0] * P.ua, S[1] + d1[1] * P.ua], d2 = dir(a + k); return [e, [e[0] + d2[0] * P.fa, e[1] + d2[1] * P.fa]]; };
    const lowEl = (a, b) => a[1] > b[1] ? a : b;
    let AL = o.reachL ? ik(shL, toL(o.reachL), P.ua, P.fa + P.hand * 0.45, lowEl) : armPts(shL, g('armL'), g('elbowL'));
    let AR = o.reachR ? ik(shR, toL(o.reachR), P.ua, P.fa + P.hand * 0.45, lowEl) : armPts(shR, g('armR'), g('elbowR'));
    const wristOf = (Ar, reach) => { if (!reach) return Ar[1]; const e = Ar[0], w = Ar[1], d = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1e-6, k = P.fa / d; return [e[0] + (w[0] - e[0]) * k, e[1] + (w[1] - e[1]) * k]; };
    const wL = wristOf(AL, o.reachL), wR = wristOf(AR, o.reachR);
    const handC = (e, w) => { const d = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1e-6; return [w[0] + (w[0] - e[0]) / d * P.hand * 0.45, w[1] + (w[1] - e[1]) / d * P.hand * 0.45]; };
    const hL = handC(AL[0], wL), hR = handC(AR[0], wR), groundY = solesY();

    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(f * h, h); ctx.translate(-ax, -ay0);
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (o.shadow) A.groundShadow(ctx, (LL[1][0] + LR[1][0]) / 2, groundY, 0.2, 0.03, 0.3);
    const F = makeFace(Object.assign({}, o, { _turn: tr }), P, t, hr * h, hr), wx = 0.9 + 0.1 * P.kid + 0.04 * P.baby;
    const headXf = () => { ctx.translate(HC[0], HC[1]); ctx.rotate(ht); ctx.scale(hr * wx, hr); };
    ctx.save(); headXf(); hairBack(ctx, F); ctx.restore();

    /* mâna */
    const hand = (e, w, open, grip) => {
      const a = Math.atan2(w[1] - e[1], w[0] - e[0]), L = P.hand, Wd = L * 0.78;
      ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(a);
      const hg = ctx.createLinearGradient(0, -Wd / 2, 0, Wd / 2); hg.addColorStop(0, sh(skin, 0.1)); hg.addColorStop(1, sh(skin, -0.2));
      ctx.strokeStyle = ink(skin); ctx.lineWidth = LW; ctx.fillStyle = hg;
      if (open && !grip) {
        for (let i = 0; i < 4; i++) { const fa = (i - 1.5) * 0.2, bx = L * 0.42, by = (i - 1.5) * Wd * 0.22, fl = L * (0.5 - Math.abs(i - 1.4) * 0.06); capsule(ctx, bx, by, bx + Math.cos(fa) * fl, by + Math.sin(fa) * fl, Wd * 0.12, Wd * 0.1); ctx.stroke(); ctx.fill(); }
        capsule(ctx, L * 0.2, -Wd * 0.3, L * 0.42, -Wd * 0.72, Wd * 0.13, Wd * 0.11); ctx.stroke(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(L * 0.3, 0, L * 0.34, Wd * 0.48, 0, 0, TAU); ctx.fill(); ctx.stroke();
      } else {
        const hl = grip ? 0.36 : 0.5;
        ctx.beginPath(); ctx.ellipse(L * hl * 0.9, 0, L * hl, Wd * (grip ? 0.5 : 0.42), 0, 0, TAU); ctx.fill(); ctx.stroke();
        capsule(ctx, L * 0.22, -Wd * 0.3, L * (grip ? 0.5 : 0.52), -Wd * (grip ? 0.42 : 0.5), Wd * 0.14, Wd * 0.12); ctx.stroke(); ctx.fill();
        if (h * L > 9) { ctx.strokeStyle = rgba(ink(skin), 0.45); ctx.lineWidth = LW * 0.7; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(L * (grip ? 0.5 : 0.62), i * Wd * 0.2); ctx.lineTo(L * (grip ? 0.68 : 0.94), i * Wd * 0.2); } ctx.stroke(); }
      }
      ctx.restore();
    };
    const arm = (S, Ar, w, open, grip) => {
      const e = Ar[0], r = P.arR;
      hand(e, w, open, grip);
      if (sleeve === 'long') { chain(ctx, [[S[0], S[1], e[0], e[1], r * 1.08, r * 1.0, shirt], [e[0], e[1], w[0], w[1], r * 1.0, r * 0.84, shirt]], LW); const d = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1e-6, ux = (w[0] - e[0]) / d, uy = (w[1] - e[1]) / d; ctx.strokeStyle = ink(shirt); ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(w[0] - uy * r * 0.84 - ux * r * 0.5, w[1] + ux * r * 0.84 - uy * r * 0.5); ctx.lineTo(w[0] + uy * r * 0.84 - ux * r * 0.5, w[1] - ux * r * 0.84 - uy * r * 0.5); ctx.stroke(); }
      else {
        chain(ctx, [[S[0], S[1], e[0], e[1], r, r * 0.9, skin], [e[0], e[1], w[0], w[1], r * 0.88, r * 0.7, skin]], LW);
        const k = 0.58, mx = S[0] + (e[0] - S[0]) * k, my = S[1] + (e[1] - S[1]) * k; chain(ctx, [[S[0], S[1], mx, my, r * 1.02, r * 1.1, shirt]], LW);
      }
    };
    const shoe = (an, d, fa) => {
      const Lf = (side ? 0.1 : 0.084) * (1 - 0.12 * P.baby), aH = P.ankle;
      ctx.save(); ctx.translate(an[0] - (side ? 0 : d * Lf * 0.1), an[1]); if (fa) ctx.rotate(fa); ctx.scale(d, 1);
      ctx.beginPath(); ctx.moveTo(-Lf * 0.34, aH); ctx.lineTo(Lf * 0.72, aH); ctx.quadraticCurveTo(Lf * 0.86, aH * 0.9, Lf * 0.8, aH * 0.35); ctx.quadraticCurveTo(Lf * 0.5, -aH * 0.25, Lf * 0.2, -aH * 0.5); ctx.lineTo(-Lf * 0.3, -aH * 0.55); ctx.quadraticCurveTo(-Lf * 0.42, aH * 0.3, -Lf * 0.34, aH); ctx.closePath();
      const sg = ctx.createLinearGradient(0, -aH * 0.5, 0, aH); sg.addColorStop(0, sh(shoes, 0.1)); sg.addColorStop(1, sh(shoes, -0.22)); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = ink(shoes); ctx.lineWidth = LW; ctx.stroke();
      if (!romper) { ctx.fillStyle = sh(shoes, -0.5); ctx.beginPath(); ctx.moveTo(-Lf * 0.36, aH * 0.72); ctx.lineTo(Lf * 0.78, aH * 0.72); ctx.quadraticCurveTo(Lf * 0.84, aH * 0.9, Lf * 0.72, aH); ctx.lineTo(-Lf * 0.34, aH); ctx.closePath(); ctx.fill(); if (h * Lf > 14) { ctx.strokeStyle = rgba(ink(shoes), 0.55); ctx.lineWidth = LW * 0.8; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(Lf * (0.26 + i * 0.12), -aH * (0.36 - i * 0.2)); ctx.lineTo(Lf * (0.36 + i * 0.12), aH * (0.02 + i * 0.16)); } ctx.stroke(); } }
      ctx.restore();
    };
    const leg = (hp, Lg, d, fa) => {
      const kn = Lg[0], an = Lg[1], r = P.thR, shorts = o.shorts || o.skirt;
      shoe(an, d, fa);
      if (shorts) { chain(ctx, [[hp[0], hp[1], kn[0], kn[1], r, r * 0.8, skin], [kn[0], kn[1], an[0], an[1], r * 0.76, r * 0.56, skin]], LW); if (!o.skirt) { const k = 0.62; chain(ctx, [[hp[0], hp[1], hp[0] + (kn[0] - hp[0]) * k, hp[1] + (kn[1] - hp[1]) * k, r * 1.1, r * 1.0, pants]], LW); } }
      else chain(ctx, [[hp[0], hp[1], kn[0], kn[1], r * 1.05, r * 0.86, pants], [kn[0], kn[1], an[0], an[1], r * 0.84, r * 0.66, pants]], LW);
    };
    const fdL = side ? 1 : -1, footL = g('footL'), footR = g('footR');
    if (side) arm(shL, AL, wL, D.openL || o.openL, o.gripL);
    leg(hipL, LL, fdL, footL); leg(hipR, LR, 1, footR);
    /* bazinul (pantaloni) */
    ctx.beginPath(); A.roundRectPath(ctx, -hwE * 1.02, hipY - 0.03, hwE * 2.04, 0.03 + P.thR * 0.95, P.thR * 0.6); ctx.fillStyle = o.skirt ? (o.skirtColor || pants) : pants; ctx.fill();
    if (o.skirt) { const sk = o.skirtColor || pants, hy = hipY + P.th * 0.72; ctx.beginPath(); ctx.moveTo(-hwE * 1.02, hipY - 0.02); ctx.quadraticCurveTo(-hwE * 1.5, hy * 0.6 + hipY * 0.4, -hwE * 1.75, hy); ctx.quadraticCurveTo(0, hy + 0.02, hwE * 1.75, hy); ctx.quadraticCurveTo(hwE * 1.5, hy * 0.6 + hipY * 0.4, hwE * 1.02, hipY - 0.02); ctx.closePath(); const kg = ctx.createLinearGradient(-hwE * 1.7, 0, hwE * 1.7, 0); kg.addColorStop(0, sh(sk, 0.14)); kg.addColorStop(0.5, sk); kg.addColorStop(1, sh(sk, -0.26)); ctx.fillStyle = kg; ctx.fill(); ctx.strokeStyle = ink(sk); ctx.lineWidth = LW; ctx.stroke(); }
    /* gâtul */
    const nr = hr * lerp(0.44, 0.36, P.kid);
    chain(ctx, [[shC[0] - up[0] * 0.01, shC[1] - up[1] * 0.01, HC[0], HC[1], nr, nr, sh(skin, -0.08)]], LW);
    /* trunchiul (în reperul lui: originea în bazin, axa în sus de-a lungul coloanei) */
    ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean);
    const TL = P.torso + br, sw = swE * (1 + br * 1.5), ww = swE * lerp(0.8, 0.9, P.kid) + P.baby * swE * 0.12, hw2 = hwE * 1.06 + (romper ? 0.006 : 0), nw = nr * 0.95, hem = romper ? P.thR * 0.6 : 0.024, belly = side ? 0.012 + 0.012 * P.baby : 0;
    const torso = () => {
      ctx.beginPath(); ctx.moveTo(-nw, -TL - 0.012);
      ctx.quadraticCurveTo(-sw * 0.7, -TL - 0.006, -sw, -TL + 0.024); ctx.quadraticCurveTo(-sw * 1.04, -TL * 0.8, -sw * 0.93, -TL * 0.68);
      ctx.bezierCurveTo(-ww, -TL * 0.5, -ww, -TL * 0.25, -hw2, hem); ctx.quadraticCurveTo(0, hem + 0.012, hw2, hem);
      ctx.bezierCurveTo(ww + belly, -TL * 0.25, ww + belly, -TL * 0.5, sw * 0.93, -TL * 0.68); ctx.quadraticCurveTo(sw * 1.04, -TL * 0.8, sw, -TL + 0.024);
      ctx.quadraticCurveTo(sw * 0.7, -TL - 0.006, nw, -TL - 0.012); ctx.quadraticCurveTo(0, -TL + nw * 0.9, -nw, -TL - 0.012); ctx.closePath();
    };
    torso(); const tg = ctx.createLinearGradient(-sw, -TL, sw * 0.9, 0); tg.addColorStop(0, sh(shirt, 0.16)); tg.addColorStop(0.5, shirt); tg.addColorStop(1, sh(shirt, -0.28)); ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = ink(shirt); ctx.lineWidth = LW; ctx.stroke();
    ctx.save(); torso(); ctx.clip();
    const cg = ctx.createLinearGradient(0, -TL - 0.02, 0, -TL + 0.06); cg.addColorStop(0, rgba(ink(shirt), 0.35)); cg.addColorStop(1, rgba(ink(shirt), 0)); ctx.fillStyle = cg; ctx.fillRect(-nw * 2, -TL - 0.02, nw * 4, 0.08);
    if (h > 90) {
      ctx.strokeStyle = rgba(ink(shirt), 0.28); ctx.lineWidth = LW * 0.9; ctx.beginPath();
      ctx.moveTo(-sw * 0.86, -TL * 0.66); ctx.quadraticCurveTo(-sw * 0.6, -TL * 0.6, -sw * 0.5, -TL * 0.5); ctx.moveTo(sw * 0.86, -TL * 0.66); ctx.quadraticCurveTo(sw * 0.6, -TL * 0.6, sw * 0.52, -TL * 0.48);
      ctx.moveTo(-ww * 0.7, -TL * 0.12); ctx.quadraticCurveTo(-ww * 0.2, -TL * 0.06, ww * 0.3, -TL * 0.13); ctx.stroke();
      ctx.strokeStyle = rgba(sh(shirt, 0.3), 0.3); ctx.beginPath(); ctx.moveTo(-sw * 0.55, -TL * 0.9); ctx.quadraticCurveTo(-sw * 0.62, -TL * 0.6, -ww * 0.6, -TL * 0.3); ctx.stroke();
    }
    if (romper) { ctx.fillStyle = rgba('#ffffff', 0.85); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, -TL * (0.78 - i * 0.2), 0.008, 0, TAU); ctx.fill(); } }
    ctx.restore();
    /* gulerul: răscroiala la gât */
    ctx.strokeStyle = ink(shirt); ctx.lineWidth = LW * 1.6; ctx.beginPath(); ctx.moveTo(-nw, -TL - 0.012); ctx.quadraticCurveTo(0, -TL + nw * 0.9, nw, -TL - 0.012); ctx.stroke();
    ctx.strokeStyle = sh(shirt, 0.2); ctx.lineWidth = LW * 0.9; ctx.stroke();
    ctx.restore();
    if (!side) arm(shL, AL, wL, D.openL || o.openL, o.gripL);
    /* capul */
    ctx.save(); headXf(); face(ctx, F); hairFront(ctx, F); ctx.restore();
    /* bastonul (în mâna R) */
    if (o.cane) { ctx.strokeStyle = ink('#8a5a34'); ctx.lineWidth = 0.02; const bx = hR[0] + 0.03; ctx.beginPath(); ctx.moveTo(bx, groundY); ctx.lineTo(hR[0], hR[1] - 0.01); ctx.quadraticCurveTo(hR[0] - 0.005, hR[1] - 0.06, hR[0] - 0.05, hR[1] - 0.045); ctx.stroke(); ctx.strokeStyle = '#a8713f'; ctx.lineWidth = 0.02 - LW * 2; ctx.stroke(); }
    arm(shR, AR, wR, D.openR || o.openR, o.gripR || o.cane);
    ctx.restore();

    const pt = (p) => toC(p), hc = toC(HC);
    return {
      head: { x: hc.x, y: hc.y, r: hr * h }, top: toC([HC[0] + hu[0] * hr * 1.08, HC[1] + hu[1] * hr * 1.08]), chin: toC([HC[0] - hu[0] * hr, HC[1] - hu[1] * hr]), mouth: toC([HC[0] - hu[0] * hr * 0.58, HC[1] - hu[1] * hr * 0.58]),
      neck: pt(nb), chest: pt([shC[0] * 0.7, hipY + (shC[1] - hipY) * 0.7]), hip: pt([0, hipY]), seat: pt([0, hipY + P.thR * 0.95]), shoulderL: pt(shL), shoulderR: pt(shR), elbowL: pt(AL[0]), elbowR: pt(AR[0]),
      handL: pt(hL), handR: pt(hR), kneeL: pt(LL[0]), kneeR: pt(LR[0]), footL: pt([LL[1][0], LL[1][1] + P.ankle]), footR: pt([LR[1][0], LR[1][1] + P.ankle]), ground: pt([0, groundY]), h: h
    };
  }

  window.People = { draw: draw, head: headOnly, AGES: AGES, SKIN: SKIN, HAIR: HAIR };
})();
