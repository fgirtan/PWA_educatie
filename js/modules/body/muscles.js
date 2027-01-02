/* Modul: Mușchii — cum mișcăm oasele (ilustrație de atlas pentru copii) */
(function () {
  const A = window.Art, C = A.C, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  const MUS = [
    { id: 'face', n: 'Mușchii feței', p: [[0, -265]], r: 22, t: 'Peste 40 de mușchi mici în față! Cu ei zâmbești, te încrunți, clipești. Pentru un zâmbet folosești vreo 12 mușchi.' },
    { id: 'neck', n: 'Mușchii gâtului', p: [[0, -220]], r: 16, t: 'Țin capul drept (e greu cât un pepene mic!) și îl întorc stânga-dreapta.' },
    { id: 'chest', n: 'Pectoralii (pieptul)', p: [[-32, -165], [32, -165]], r: 30, t: 'Mușchii pieptului: îi folosești când împingi ceva sau când îmbrățișezi pe cineva.' },
    { id: 'heart', n: 'Inima', p: [[14, -150]], r: 13, t: 'Și <b>inima e un mușchi</b>! Cel mai harnic: bate fără oprire, zi și noapte, toată viața. Nu poți s-o oprești cu voia ta.' },
    { id: 'abs', n: 'Abdomenul (burta)', p: [[0, -95]], r: 32, t: 'Mușchii burții țin corpul drept și protejează organele dinăuntru. Îi folosești când te ridici din pat.' },
    { id: 'biceps', n: 'Bicepsul', p: [[-82, -126], [82, -126]], r: 18, t: '<b>Bicepsul</b> îndoaie brațul. Încearcă: pune mâna pe braț și îndoaie cotul. Simți cum se umflă?' },
    { id: 'thigh', n: 'Coapsa (cvadricepsul)', p: [[-30, 44], [30, 44]], r: 28, t: 'Mușchii coapsei sunt printre cei mai puternici: cu ei mergi, alergi, sari și urci scările.' },
    { id: 'calf', n: 'Gamba', p: [[-30, 150], [30, 150]], r: 18, t: 'Gamba te ridică pe vârfuri și te împinge înainte când mergi. E legată de călcâi printr-un tendon foarte puternic.' },
    { id: 'glute', n: 'Fesierii', p: [[0, -20]], r: 26, t: 'Cel mai mare mușchi din corp e <b>fesierul mare</b>, cel pe care stai! Te ajută să urci și să te ridici.' }
  ];
  const SKIN = '#6a5157', SKIN_LINE = 'rgba(255,216,200,0.9)', MUSC = '#b8404a', TENDON = '#f0e8d4';

  function mkView(api, wide, narrow) {
    const N = api.W < 700 && api.W < api.H * 1.35, r = N ? narrow : wide, f = window.Fit(api, r[2], r[3]);
    return {
      N: N, k: f.k, ls: clamp(13.5 / f.k, 16, 28),
      apply: function (ctx) { ctx.translate(f.ox, f.oy); ctx.scale(f.k, f.k); ctx.translate(-r[0], -r[1]); },
      fwd: function (x, y) { return [(x - r[0]) * f.k + f.ox, (y - r[1]) * f.k + f.oy]; },
      inv: function (x, y) { const p = f.inv(x, y); return [p[0] + r[0], p[1] + r[1]]; }
    };
  }
  function heartIcon(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 0.75); ctx.bezierCurveTo(-1.25, -0.05, -0.75, -1.05, 0, -0.42); ctx.bezierCurveTo(0.75, -1.05, 1.25, -0.05, 0, 0.75); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 0.16; ctx.stroke(); ctx.restore();
  }
  function apple(ctx, x, y, r) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.moveTo(0, -r * 0.62); ctx.bezierCurveTo(r * 0.5, -r * 1.1, r * 1.15, -r * 0.6, r * 1.0, r * 0.1); ctx.bezierCurveTo(r * 0.9, r * 0.75, r * 0.4, r * 1.08, 0, r * 0.9); ctx.bezierCurveTo(-r * 0.4, r * 1.08, -r * 0.9, r * 0.75, -r * 1.0, r * 0.1); ctx.bezierCurveTo(-r * 1.15, -r * 0.6, -r * 0.5, -r * 1.1, 0, -r * 0.62); ctx.closePath();
    ctx.fillStyle = '#e8453c'; ctx.fill(); A.grainFill(ctx, -r * 0.7, -r * 0.8, r * 0.8, r, { dark: 0.4, light: 0.35 }); ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 3; ctx.stroke(); face(ctx, 0, 0, r * 0.28, 0);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.3, r * 0.16, r * 0.3, 0.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -r * 0.6); ctx.quadraticCurveTo(r * 0.05, -r * 0.95, r * 0.2, -r * 1.12); ctx.stroke();
    ctx.fillStyle = '#5aa63c'; ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 0.12, -r * 0.92); ctx.quadraticCurveTo(r * 0.55, -r * 1.4, r * 0.95, -r * 1.05); ctx.quadraticCurveTo(r * 0.5, -r * 0.8, r * 0.12, -r * 0.92); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /* fața mușchiului: f = 0 doarme/se relaxează, 1 = trage din greu */
  function face(ctx, x, y, s, f) { if (Art.REAL) return;
    ctx.save(); ctx.strokeStyle = ctx.fillStyle = '#3a1020'; ctx.lineWidth = Math.max(1.4, s * 0.3); ctx.lineCap = 'round';
    for (const q of [-1, 1]) { ctx.beginPath(); if (f > 0.5) { ctx.moveTo(x + q * s * 1.45, y - s * 0.45); ctx.lineTo(x + q * s * 0.6, y); ctx.lineTo(x + q * s * 1.45, y + s * 0.4); } else ctx.arc(x + q * s, y, s * 0.42, 0.25, Math.PI - 0.25); ctx.stroke(); }
    if (f > 0.5) { A.roundRectPath(ctx, x - s * 0.75, y + s * 0.7, s * 1.5, s * 0.75, s * 0.2); ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - s * 0.25, y + s * 0.7); ctx.lineTo(x - s * 0.25, y + s * 1.45); ctx.moveTo(x + s * 0.25, y + s * 0.7); ctx.lineTo(x + s * 0.25, y + s * 1.45); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(x, y + s * 0.5, s * 0.55, 0.3, Math.PI - 0.3); ctx.stroke(); }
    ctx.restore();
  }
  /* disc de ganteră văzut pieziș */
  function plate(ctx, x, y, r, ang, dark) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const col = dark ? '#2c6c68' : '#3f9a94';
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.42, r, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); A.grainFill(ctx, -r * 0.4, -r, r * 0.4, r, { dark: 0.4, light: 0.35 }); ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.strokeStyle = '#ffc23d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.3, r * 0.74, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = A.shade(col, -0.3); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.12, r * 0.28, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  defineModule({
    id: 'muscles', title: 'Mușchii', sub: 'Cum mișcăm oasele: mușchii trag, nu împing',
    start: function (api) {
      let ctx = api.ctx, d3 = false, rot = 1.57, bm3 = 0; const G = api.scena('muschi-app'); let mode = 'arm', ang = 0.4, angT = 0.4, wt = 0, auto = true, sel = null, selT = 0, grip = 0;
      const rm = api.row(''), bs = {};
      [['arm', '💪 Brațul'], ['body', '🧍 Mușchii corpului']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const ra = api.row('');
      const sl = api.slider(ra, { label: 'Îndoaie brațul', min: 0, max: 1, step: 0.01, value: ang, fmt: (v) => v < 0.2 ? 'întins' : v > 0.8 ? 'îndoit tare' : 'puțin îndoit', onInput: (v) => { angT = v; auto = false; ab.classList.remove('on'); } });
      const ab = api.button(ra, '🔁 Singur', () => { auto = !auto; ab.classList.toggle('on', auto); }); ab.classList.add('on');
      const WT = ['fără greutate', '🍎 un măr', '🏋️ o ganteră'];
      api.button(ra, '🏋️ Schimbă greutatea', () => { wt = (wt + 1) % 3; api.say('Acum ține ' + WT[wt] + '. ' + (wt ? 'Bicepsul trebuie să tragă <b>mai tare</b>: vezi cum se face mai roșu și mai gros.' : '')); });
      function setMode(m) { mode = m; sel = null; for (const k in bs) bs[k].classList.toggle('on', k === m); ra.style.display = m === 'arm' ? '' : 'none'; api.say(m === 'arm' ? 'Mușchii pot doar să <b>tragă</b>, nu să împingă. De aceea lucrează în <b>perechi</b>: <b>bicepsul</b> (în față) se strânge și îndoaie brațul, iar <b>tricepsul</b> (în spate) se strânge și îl întinde la loc. Când unul trage, celălalt se relaxează.' : 'Avem peste <b>600 de mușchi</b>! Ei sunt legați de oase prin <b>tendoane</b>, ca niște sfori. Atinge corpul ca să afli ce face fiecare mușchi.'); api.layout(); }
      let V = null;
      /* locul fiecărui mușchi pe modelul 3D (metri) și ce se aprinde când îl atingi */
      const L3 = { face: [[[0, 1.6, 0.09]], ''], neck: [[[0, 1.46, 0.03]], 'neck.*|trapezius.*'], chest: [[[-0.09, 1.31, 0.09], [0.09, 1.31, 0.09]], 'chest.*'], heart: [[[0.02, 1.3, 0.06]], 'heart'], abs: [[[0, 1.1, 0.1]], 'abdominal.*'], biceps: [[[-0.195, 1.25, 0], [0.195, 1.25, 0]], 'upper_arm.*'], thigh: [[[-0.1, 0.7, 0.04], [0.1, 0.7, 0.04]], 'quadriceps.*|adductors.*'], calf: [[[-0.1, 0.32, -0.03], [0.1, 0.32, -0.03]], 'calf.*'], glute: [[[0, 0.93, -0.08]], 'gluteal.*'] };
      const P3 = (q) => { const p = G.pj(G.ctl.punct(new G3.T.Vector3(q[0], q[1], q[2]))); return V.inv(p[0], p[1]); };
      api.pointer({ down: (x, y) => { if (mode !== 'body' || !V) return; const p = V.inv(x, y); if (d3) { let b = null, e = 1e9; for (const m of MUS) for (const q of L3[m.id][0]) { const c = P3(q), d = Math.hypot(p[0] - c[0], p[1] - c[1]) / (m.r + 12); if (d < 1.25 && d < e) { e = d; b = m; } } if (b) { sel = b.id; selT = 0; api.say('<b>' + b.n + '.</b> ' + b.t); } return; } let best = null, bd = 1e9; for (const m of MUS) for (const q of m.p) { const d = Math.hypot(p[0] - (500 + q[0] * 1.5), p[1] - (330 + q[1] * 1.0)); if (d < m.r * 1.6 + 14 && d < bd) { bd = d; best = m; } } if (best) { sel = best.id; selT = 0; api.say('<b>' + best.n + '.</b> ' + best.t); } } });

      /* ---------- ajutoare de desen ---------- */
      const lab = (s, x, y, o) => A.label(ctx, s, x, y, Object.assign({ size: V.ls, bg: A.LABEL_BG }, o || {}));
      function boneGrad() { return '#fff3d6'; }
      /* os lung: corp cu „talie” și capete îngroșate; ra/rb = raza capetelor */
      function longBone(ax, ay, bx, by, w, ra, rb) {
        const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L, mx = (ax + bx) / 2, my = (ay + by) / 2;
        const parts = [() => { ctx.moveTo(ax + nx * w, ay + ny * w); ctx.quadraticCurveTo(mx + nx * w * 0.62, my + ny * w * 0.62, bx + nx * w, by + ny * w); ctx.lineTo(bx - nx * w, by - ny * w); ctx.quadraticCurveTo(mx - nx * w * 0.62, my - ny * w * 0.62, ax - nx * w, ay - ny * w); ctx.closePath(); }];
        if (ra > 0) parts.push(() => ctx.arc(ax, ay, ra, 0, TAU));
        if (rb > 0) for (const sd of [-1, 1]) parts.push(() => ctx.arc(bx + ux * rb * 0.2 + nx * sd * rb * 0.55, by + uy * rb * 0.2 + ny * sd * rb * 0.55, rb * 0.8, 0, TAU));
        const lsd = (-nx - ny) > 0 ? 1 : -1;
        ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 5; for (const f of parts) { ctx.beginPath(); f(); ctx.stroke(); }
        ctx.fillStyle = boneGrad(mx + nx * lsd * w * 1.6, my + ny * lsd * w * 1.6, mx - nx * lsd * w * 1.6, my - ny * lsd * w * 1.6); for (const f of parts) { ctx.beginPath(); f(); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, w * 0.26); ctx.beginPath(); ctx.moveTo(ax + ux * w * 1.6 + nx * lsd * w * 0.4, ay + uy * w * 1.6 + ny * lsd * w * 0.4); ctx.lineTo(bx - ux * w * 1.6 + nx * lsd * w * 0.4, by - uy * w * 1.6 + ny * lsd * w * 0.4); ctx.stroke();
        ctx.restore();
      }
      /* mușchi în formă de fus, cu tendoane la capete: p0→p1, bow = cât se arcuiește în lateral, thick = grosimea burții */
      function muscle(p0, p1, o) {
        const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bow = o.bow || 0, th = o.thick / 2, b0 = o.b0 === undefined ? 0.1 : o.b0, b1 = o.b1 === undefined ? 0.86 : o.b1, on = o.on || 0;
        const c = A.mix(o.col || MUSC, '#ff3a4a', on), n = 22;
        const cen = (u) => { const s = Math.sin(Math.PI * u); return [p0[0] + dx * u + nx * bow * s, p0[1] + dy * u + ny * bow * s]; };
        const hw = (v) => th * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.85)), 0.75);
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        /* tendonul, pe toată lungimea */
        ctx.beginPath(); for (let i = 0; i <= n; i++) { const q = cen(i / n); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        ctx.strokeStyle = A.ink(TENDON); ctx.lineWidth = (o.tw || 7) + 2; ctx.stroke(); ctx.strokeStyle = TENDON; ctx.lineWidth = o.tw || 7; ctx.stroke();
        /* burta mușchiului */
        const Lp = [], Rp = [], side = (k) => { const out = []; for (let i = 0; i <= n; i++) { const v = i / n, u = lerp(b0, b1, v), q = cen(u), h = hw(v) * k, s = bow >= 0 ? 1 : -1; out.push([q[0] + nx * h * s * (k > 0 ? 1.25 : 0.75), q[1] + ny * h * s * (k > 0 ? 1.25 : 0.75)]); } return out; };
        for (const q of side(1)) Lp.push(q); for (const q of side(-1)) Rp.push(q);
        ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]); for (const q of Lp) ctx.lineTo(q[0], q[1]); for (let i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath();
        const m = cen((b0 + b1) / 2), g = ctx.createLinearGradient(m[0] - th * 0.9, m[1] - th * 0.9, m[0] + th * 0.9, m[1] + th * 0.9); g.addColorStop(0, c); g.addColorStop(1, c);
        ctx.fillStyle = g; ctx.fill(); A.grainFill(ctx, m[0] - th, m[1] - th, m[0] + th, m[1] + th, { dark: 0.28, light: 0.22 }); ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 3; ctx.stroke();
        /* fibrele: se îngroașă când mușchiul se strânge */
        ctx.lineWidth = 1 + on * 1.3;
        for (let f = -3; f <= 3; f++) { if (!f && th < 14) continue; const k = f / 4; ctx.strokeStyle = f % 2 ? 'rgba(255,225,215,0.3)' : 'rgba(80,10,25,0.28)'; ctx.beginPath(); for (let i = 1; i < n; i++) { const a = Lp[i], b = Rp[i], x = lerp(b[0], a[0], 0.5 + k * 0.5), y = lerp(b[1], a[1], 0.5 + k * 0.5); i === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
        ctx.restore();
        return { mid: m };
      }
      /* mâna, văzută din lateral, în coordonatele antebrațului (u = în lungul lui, v = spre palmă) */
      const HAND_OPEN = [[-4, -13], [20, -14], [40, -13], [58, -10], [72, -5], [80, 2], [78, 9], [66, 8], [52, 6], [40, 11], [22, 14], [-4, 12]];
      const HAND_FIST = [[-4, -13], [18, -14], [36, -15], [48, -11], [53, -2], [52, 9], [46, 17], [38, 19], [32, 16], [28, 14], [20, 15], [-4, 12]];
      const THUMB_OPEN = [[6, 1], [20, 1], [36, 7], [49, 14], [48, 21], [38, 22], [22, 16], [8, 12]];
      const THUMB_FIST = [[6, 1], [18, 1], [30, 4], [41, 9], [44, 16], [36, 20], [20, 16], [8, 12]];
      function hand(wx, wy, d, p, g) {
        const L2 = (u, v) => [wx + d[0] * u + p[0] * v, wy + d[1] * u + p[1] * v];
        const mixP = (A0, B0) => A0.map((q, i) => L2(lerp(q[0], B0[i][0], g), lerp(q[1], B0[i][1], g)));
        const skinFill = () => { ctx.fillStyle = '#f0b48a'; ctx.fill(); A.grainFill(ctx, wx - 20, wy - 30, wx + 40, wy + 40, { dark: 0.3, light: 0.3 }); ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(); };
        ctx.save(); ctx.beginPath(); A.smoothPath(ctx, mixP(HAND_OPEN, HAND_FIST), true, 0.42); skinFill();
        /* degetele (se văd unul în spatele celuilalt) și cuta încheieturii */
        ctx.strokeStyle = 'rgba(140,80,60,0.45)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.beginPath();
        for (const k of [0.36, 0.7]) { const q0 = L2(lerp(42, 40, g), lerp(-9, -11, g) + k * lerp(13, 22, g)), q1 = L2(lerp(60, 49, g), lerp(-6, -6, g) + k * lerp(13, 20, g)), q2 = L2(lerp(77, 50, g), lerp(0, 2, g) + k * lerp(9, 14, g)); ctx.moveTo(q0[0], q0[1]); ctx.quadraticCurveTo(q1[0], q1[1], q2[0], q2[1]); }
        let q = L2(2, -9), q2 = L2(3, 8); ctx.moveTo(q[0], q[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke();
        /* degetul mare, deasupra */
        ctx.beginPath(); A.smoothPath(ctx, mixP(THUMB_OPEN, THUMB_FIST), true, 0.45); skinFill();
        ctx.restore();
      }
      function drawArm(dt, t) {
        const N = V.N, ls = V.ls;
        if (auto) angT = (Math.sin(t * 0.9) + 1) / 2; ang = A.damp(ang, angT, 6, dt); sl.set(ang); grip = A.damp(grip, wt === 2 ? 1 : wt === 1 ? 0.45 : 0.12, 6, dt);
        const sh = [372, 100], elbow = [372, 308], a = lerp(0.05, 2.35, ang), fl = 185;
        const d = [Math.sin(a), Math.cos(a)], p = [Math.cos(a), -Math.sin(a)];
        const wx = elbow[0] + d[0] * fl, wy = elbow[1] + d[1] * fl, at = (u, v) => [elbow[0] + d[0] * u + p[0] * v, elbow[1] + d[1] * u + p[1] * v];
        const load = 1 + wt * 0.5, bOn = clamp(ang * load * 0.8, 0, 1), tOn = clamp((1 - ang) * 0.9, 0, 1);
        /* brațul e desenat mărit și puțin aplecat în față, ca să încapă și întins, și îndoit */
        const SC = 0.87, ROT = -0.3, SO = [392, 196], cR = Math.cos(ROT), sR = Math.sin(ROT);
        const T = (q) => { const x = (q[0] - sh[0]) * SC, y = (q[1] - sh[1]) * SC; return [SO[0] + x * cR - y * sR, SO[1] + x * sR + y * cR]; };
        if (d3) ctx = api.gol;
        /* copilul, din profil: brațul „cu raze X” e al lui */
        A.cut(ctx, [[352, 128], [404, 128], [410, 172], [350, 176]], '#d99468', { t: 0.3, dark: 0.3, light: 0 });
        A.cut(ctx, [[344, 158], [398, 156], [436, 184], [456, 250], [450, 340], [444, 440], [452, 760], [292, 760], [298, 440], [286, 330], [288, 230], [308, 176]], '#3f9aa0', { t: 0.4, box: [300, 160, 470, 420], dark: 0.4, line: '#1d5560', lw: 2.5 });
        ctx.strokeStyle = '#fbf0d4'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(350, 160); ctx.quadraticCurveTo(378, 180, 402, 158); ctx.stroke();
        window.People.head(ctx, 388, 74, 70, t, { age: 'child', hair: '#4a2530', skin: '#f0b48a', turn: 0.55, look: [0.6, 0.5], mouth: bOn > 0.75 && wt === 2 ? 'effort' : 'smile', smile: 0.9 });
        ctx.save(); ctx.translate(SO[0], SO[1]); ctx.rotate(ROT); ctx.scale(SC, SC); ctx.translate(-sh[0], -sh[1]);
        /* pielea: conturul brațului, ca să se vadă ce e înăuntru */
        const bb = bOn * 7, tb = tOn * 4;
        const upper = [[62, -26], [70, 20], [68 + bb, 80], [60 + bb, 140], [49, 196], [47, 226], [-46, 226], [-52, 180], [-64 - tb, 110], [-70 - tb, 40], [-76, -8], [-62, -48], [-22, -70], [30, -60]].map((q) => [sh[0] + q[0], sh[1] + q[1]]);
        const fore = [[-12, 46], [40, 50], [90, 41], [140, 30], [fl + 2, 24], [fl + 2, -24], [140, -28], [90, -36], [40, -43], [-12, -44], [-40, -18], [-36, 26]].map((q) => at(q[0], q[1]));
        const parts = [() => A.smoothPath(ctx, upper, true, 0.42), () => A.smoothPath(ctx, fore, true, 0.42), () => ctx.arc(elbow[0], elbow[1], 46, 0, TAU)];
        ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = SKIN_LINE; ctx.lineWidth = 6; for (const f of parts) { ctx.beginPath(); f(); ctx.stroke(); } ctx.fillStyle = SKIN; for (const f of parts) { ctx.beginPath(); f(); ctx.fill(); } ctx.restore();
        /* omoplatul (în spate) */
        ctx.save(); ctx.beginPath(); A.smoothPath(ctx, [[-60, -34], [-22, -46], [8, -32], [10, -6], [-8, 14], [-32, 44], [-56, 30]].map((q) => [sh[0] + q[0], sh[1] + q[1]]), true, 0.4);
        ctx.fillStyle = boneGrad(sh[0] - 60, sh[1] - 50, sh[0] + 10, sh[1] + 50); ctx.fill(); A.grainFill(ctx, sh[0] - 50, sh[1] - 40, sh[0] + 10, sh[1] + 50, { skin: true, dark: 0.4, light: 0.2 }); ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
        /* oasele: humerusul, apoi ulna (cu vârful cotului) și radiusul */
        const olec = at(-17, -11), bIns = at(48, 9);
        { const u0 = at(-4, -7), u1 = at(fl - 2, -8), r0 = at(14, 8), r1 = at(fl - 2, 8); longBone(u1[0], u1[1], u0[0], u0[1], 6, 8, 0); longBone(r0[0], r0[1], r1[0], r1[1], 6, 8, 0);
          ctx.save(); ctx.beginPath(); ctx.arc(olec[0], olec[1], 11, 0, TAU); ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = boneGrad(olec[0] - 10, olec[1] - 10, olec[0] + 10, olec[1] + 10); ctx.fill(); ctx.restore(); }
        longBone(elbow[0], elbow[1], sh[0], sh[1], 11, 15, 0); ctx.save(); ctx.beginPath(); ctx.arc(sh[0], sh[1], 21, 0, TAU); ctx.strokeStyle = '#4a1f30'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = boneGrad(sh[0] - 20, sh[1] - 20, sh[0] + 20, sh[1] + 20); ctx.fill(); ctx.restore();
        /* mușchii antebrațului, estompați */
        ctx.save(); ctx.globalAlpha = 0.5; muscle(at(8, 20), at(fl - 26, 12), { bow: -6, thick: 30, col: '#9a4a56', tw: 4, b0: 0.02, b1: 0.8 }); muscle(at(4, -22), at(fl - 30, -13), { bow: 5, thick: 22, col: '#8f4450', tw: 4, b0: 0.02, b1: 0.78 }); ctx.restore();
        /* tricepsul (în spate) și bicepsul (în față) */
        const tri = muscle([sh[0] - 22, sh[1] + 20], olec, { bow: 19 + tOn * 5, thick: lerp(34, 50, tOn), on: tOn, col: '#a8343e', b0: 0.06, b1: lerp(0.86, 0.8, tOn) });
        const bi = muscle([sh[0] + 16, sh[1] + 4], bIns, { bow: -(17 + ang * 10), thick: lerp(32, 56, ang) + wt * 6, on: bOn, b0: lerp(0.08, 0.14, ang), b1: lerp(0.84, 0.7, ang) });
        /* fețele: cel care trage se încruntă și strânge din dinți, celălalt se odihnește */
        for (const [m, on, s0] of [[bi, bOn, 6.4], [tri, tOn, 5.4]]) { ctx.save(); ctx.translate(m.mid[0], m.mid[1]); ctx.rotate(-ROT); face(ctx, 0, -s0 * 0.5, s0 * (1.35 + on * 0.5), on); ctx.restore(); }
        /* greutatea și mâna */
        const hc = [wx + d[0] * 40 + p[0] * 6, wy + d[1] * 40 + p[1] * 6], ex = 0.93, ey = 0.36, pa = Math.atan2(ey, ex);
        if (wt === 2) { plate(ctx, hc[0] - ex * 30, hc[1] - ey * 30, 34, pa, true); ctx.save(); ctx.strokeStyle = '#4a1f30'; ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(hc[0] - ex * 30, hc[1] - ey * 30); ctx.lineTo(hc[0] + ex * 30, hc[1] + ey * 30); ctx.stroke(); ctx.strokeStyle = '#ffc23d'; ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); }
        hand(wx, wy, d, p, grip);
        if (wt === 1) { const ac = [wx + d[0] * 50 + p[0] * 26, wy + d[1] * 50 + p[1] * 26]; apple(ctx, ac[0], ac[1], 22); }
        if (wt === 2) plate(ctx, hc[0] + ex * 30, hc[1] + ey * 30, 36, pa, false);
        ctx.restore();
        /* etichete */
        if (d3) ctx = api.ctx;
        bm3 = bOn;
        const hot = '#ffb0b8', bm = d3 ? P3([-0.215, 1.255, -0.005]).map((v, i) => v + [-24, 26][i]) : T(bi.mid), tm = d3 ? P3([-0.21, 1.26, -0.07]).map((v, i) => v + [14, 46][i]) : T(tri.mid), shT = d3 ? P3([-0.19, 1.38, -0.03]) : T(sh), elT = d3 ? P3([-0.235, 1.115, -0.045]) : T(elbow);
        lab('Bicepsul ' + (bOn > 0.5 ? '— trage!' : '— se relaxează'), N ? 610 : 760, N ? -12 : 110, { tx: bm[0] + 24, ty: bm[1] - 26, color: bOn > 0.5 ? hot : '#fff' });
        lab('Tricepsul ' + (tOn > 0.5 ? '— trage!' : '— se relaxează'), N ? 270 : 150, N ? -12 : 250, { tx: tm[0] - 14, ty: tm[1] - 46, color: tOn > 0.5 ? hot : '#fff' });
        lab('Osul brațului', N ? 210 : 150, N ? 52 : 130, { tx: shT[0] - 6, ty: shT[1] });
        lab('Cotul (încheietura)', N ? 250 : 160, N ? 440 : 400, { tx: elT[0] - 10, ty: elT[1] + 6 });
        { const tp = d3 ? P3([-0.235, 1.15, 0.005]) : T([lerp(bIns[0], bi.mid[0], 0.25), lerp(bIns[1], bi.mid[1], 0.25)]); lab('Tendonul', N ? 200 : 170, N ? 505 : 480, { tx: tp[0], ty: tp[1] }); }
        /* indicator de efort */
        const mx0 = N ? 400 : 720, my0 = N ? 590 : 420;
        A.text(ctx, 'Efortul bicepsului', mx0 + 100, my0 - ls * 1.1, { size: ls * 0.94 }); A.meter(ctx, mx0, my0, 200, 16, bOn, '#ff4a5a');
      }

      /* ---------- corpul cu grupele mari de mușchi ---------- */
      let blinkT = 2.5, blink = 0;
      function shape(pts, col, o) {            // o: {on, fib:[dx,dy] sau fan:[x,y], mir}
        o = o || {};
        for (const s of (o.mir === false ? [1] : [-1, 1])) {
          const P = pts.map((q) => [500 + s * q[0], q[1]]), c = o.on ? '#ff5a52' : col;
          let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
          ctx.save(); ctx.beginPath(); A.smoothPath(ctx, P, true, o.tension === undefined ? 0.45 : o.tension);
          ctx.fillStyle = c; ctx.fill(); A.grainFill(ctx, x0, y0, x1, y1, { dark: 0.3, light: 0.26 });
          ctx.save(); ctx.clip(); ctx.lineWidth = 1; ctx.lineCap = 'round';
          if (o.fan) { const fx = 500 + s * o.fan[0], fy = o.fan[1]; for (let i = 0; i < 12; i++) { const a = (o.fan[2] || 0) + i * (o.fan[3] || 0.16), aa = s > 0 ? a : Math.PI - a; ctx.strokeStyle = i % 2 ? 'rgba(255,225,215,0.26)' : 'rgba(80,10,25,0.24)'; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(aa) * 200, fy + Math.sin(aa) * 200); ctx.stroke(); } }
          else if (o.fib) { const L = Math.hypot(o.fib[0], o.fib[1]), ux = s * o.fib[0] / L, uy = o.fib[1] / L, cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2; for (let i = -8; i <= 8; i++) { const ox = cxm - uy * i * 6, oy = cym + ux * i * 6; ctx.strokeStyle = i % 2 ? 'rgba(255,225,215,0.26)' : 'rgba(80,10,25,0.24)'; ctx.beginPath(); ctx.moveTo(ox - ux * 120, oy - uy * 120); ctx.lineTo(ox + ux * 120, oy + uy * 120); ctx.stroke(); } }
          ctx.restore();
          ctx.beginPath(); A.smoothPath(ctx, P, true, o.tension === undefined ? 0.45 : o.tension); ctx.strokeStyle = o.on ? '#ffe36a' : '#4a1f30'; ctx.lineWidth = o.on ? 3.4 : 2.4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
        }
      }
      const BODY = [[17, 104], [22, 124], [58, 134], [92, 142], [112, 164], [128, 200], [146, 238], [160, 280], [174, 318], [182, 344], [176, 366], [162, 366], [156, 344], [150, 318], [132, 284], [116, 248], [98, 214], [88, 196], [84, 240], [76, 280], [80, 316], [84, 356], [78, 408], [66, 428], [70, 470], [66, 512], [56, 540], [66, 562], [60, 574], [34, 574], [30, 560], [36, 536], [30, 500], [28, 462], [30, 428], [22, 396], [8, 352], [0, 344]];
      function drawBody(dt, t) {
        selT += dt; const cx = 500, cy = 330, sx = 1.5, sy = 1.0, N = V.N, ls = V.ls;
        const P = (x, y) => [cx + x * sx, cy + y * sy];
        blinkT -= dt; if (blinkT < 0) { blinkT = 2.5 + Math.random() * 3; blink = 1; } blink = Math.max(0, blink - dt * 7);
        const on = (id) => sel === id;
        if (d3) ctx = api.gol;
        /* silueta: pielea */
        const full = BODY.concat(BODY.slice().reverse().filter((q) => q[0] !== 0).map((q) => [-q[0], q[1]])).map((q) => [500 + q[0], q[1]]);
        ctx.save(); ctx.beginPath(); A.smoothPath(ctx, full, true, 0.4); ctx.strokeStyle = SKIN_LINE; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = '#6a5054'; ctx.fill(); ctx.restore();
        const M1 = '#e0604f', M2 = '#c9474a', M3 = '#ee7d62';
        /* gâtul și umerii */
        shape([[20, 108], [40, 122], [84, 140], [56, 142], [26, 136], [14, 126]], M2, { on: on('neck'), fib: [3, 1] });
        shape([[6, 140], [16, 106], [24, 104], [14, 140]], M3, { on: on('neck'), fib: [0.25, 1], tension: 0.3 });
        /* umărul (deltoidul) */
        shape([[80, 138], [102, 142], [118, 160], [124, 184], [112, 200], [98, 188], [86, 166]], M1, { fan: [112, 206, -2.1, 0.1] });
        /* pectoralii */
        shape([[4, 144], [44, 140], [80, 146], [92, 172], [70, 198], [36, 208], [4, 202]], M3, { on: on('chest'), fan: [96, 170, 2.45, 0.13] });
        /* inima, văzută prin piept */
        { const o2 = on('heart'), bt = 1 + 0.06 * Math.pow(Math.max(0, Math.sin(t * 6.5)), 4); heartIcon(ctx, 521, 180, 12 * bt, o2 ? '#ff6a70' : '#8e2438'); if (o2) { ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(521, 181, 17, 0, TAU); ctx.stroke(); } }
        /* abdomenul: „pătrățelele” și mușchii oblici */
        shape([[36, 210], [68, 202], [78, 240], [72, 284], [74, 306], [40, 304]], M2, { fib: [-1, 1.6] });
        for (let r = 0; r < 4; r++) { const y = 210 + r * 24, w = 30 - r * 1.5; shape([[3, y], [w * 0.5, y - 2], [w, y + 1], [w + 1, y + 19], [w * 0.5, y + 22], [3, y + 20]], M1, { on: on('abs'), fib: [0, 1], tension: 0.3 }); }
        ctx.strokeStyle = TENDON; ctx.globalAlpha = 0.6; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(500, 206); ctx.lineTo(500, 306); ctx.stroke(); ctx.globalAlpha = 1;
        /* brațul: bicepsul, apoi antebrațul */
        shape([[100, 196], [112, 184], [128, 194], [144, 232], [137, 250], [120, 238], [104, 218]], M3, { on: on('biceps'), fib: [0.45, 1] });
        shape([[124, 250], [142, 244], [158, 278], [170, 314], [158, 320], [144, 300], [128, 272]], M2, { fib: [0.45, 1] });
        /* coapsa: cvadricepsul (trei părți) */
        shape([[56, 334], [80, 330], [84, 372], [76, 408], [62, 418], [58, 380]], M2, { on: on('thigh'), fib: [-0.1, 1] });
        shape([[30, 340], [56, 334], [60, 380], [56, 414], [40, 414], [32, 380]], M3, { on: on('thigh'), fib: [0.05, 1] });
        shape([[12, 352], [30, 344], [34, 384], [40, 414], [26, 410], [18, 384]], M1, { on: on('thigh'), fib: [0.3, 1] });
        /* rotula */
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(500 + s * 47, 424, 12, 10, 0, 0, TAU); ctx.fillStyle = boneGrad(500 + s * 47 - 10, 414, 500 + s * 47 + 10, 434); ctx.fill(); ctx.strokeStyle = A.ink(C.boneShade); ctx.lineWidth = 1.4; ctx.stroke(); }
        /* gamba */
        shape([[52, 440], [68, 446], [70, 486], [62, 520], [54, 528], [50, 490]], M2, { on: on('calf'), fib: [0, 1] });
        shape([[32, 444], [50, 438], [52, 490], [50, 530], [40, 532], [32, 496]], M3, { on: on('calf'), fib: [0.08, 1] });
        /* șortul */
        ctx.save(); const SH = '#3d6fa8'; ctx.beginPath(); A.smoothPath(ctx, [[-78, 292], [0, 300], [78, 292], [82, 318], [88, 364], [50, 372], [8, 362], [0, 350], [-8, 362], [-50, 372], [-88, 364], [-82, 318]].map((q) => [500 + q[0], q[1]]), true, 0.35);
        const sg = ctx.createLinearGradient(420, 0, 590, 0); sg.addColorStop(0, A.shade(SH, 0.16)); sg.addColorStop(0.5, SH); sg.addColorStop(1, A.shade(SH, -0.32)); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = A.ink(SH); ctx.lineWidth = 1.6; ctx.stroke();
        ctx.strokeStyle = 'rgba(200,220,250,0.4)'; ctx.beginPath(); ctx.moveTo(424, 302); ctx.quadraticCurveTo(500, 310, 576, 302); ctx.stroke(); ctx.strokeStyle = 'rgba(15,30,60,0.4)'; ctx.beginPath(); ctx.moveTo(500, 310); ctx.lineTo(500, 350); ctx.stroke(); ctx.restore();
        /* mâinile și labele picioarelor: piele */
        const skinFill = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, A.shade(C.skin, 0.1)); g.addColorStop(1, A.shade(C.skin, -0.25)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.ink(C.skin); ctx.lineWidth = 1.5; ctx.stroke(); };
        for (const s of [-1, 1]) {
          ctx.beginPath(); A.smoothPath(ctx, [[156, 318], [172, 314], [184, 336], [186, 362], [180, 378], [170, 380], [162, 372], [158, 356], [150, 348], [150, 334]].map((q) => [500 + s * q[0], q[1]]), true, 0.45); skinFill(500 + s * 150 - 18, 500 + s * 150 + 18);
          ctx.strokeStyle = 'rgba(140,80,60,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); for (const dx of [166, 172, 178]) { ctx.moveTo(500 + s * dx, 360); ctx.lineTo(500 + s * (dx + 1), 376); } ctx.stroke();
          ctx.beginPath(); A.smoothPath(ctx, [[34, 536], [56, 538], [66, 560], [62, 576], [36, 577], [28, 566]].map((q) => [500 + s * q[0], q[1]]), true, 0.45); skinFill(500 + s * 46 - 20, 500 + s * 46 + 20);
        }
        /* capul: față, urechi, păr */
        const hx = 500, hy = 62;
        window.People.head(ctx, hx, hy - 6, 54, t, { age: 'child', hair: '#4a2530', skin: '#f0b48a', eyes: 1 - blink, smile: 1 });
        if (d3) ctx = api.ctx;
        /* zonele care pot fi atinse */
        for (const m of MUS) for (const q of (d3 ? L3[m.id][0] : m.p)) { if (d3 && sel && sel !== m.id && Math.cos(rot) < 0.3) continue; const p = d3 ? P3(q) : P(q[0], q[1]), o2 = sel === m.id; ctx.strokeStyle = o2 ? '#ffe36a' : 'rgba(255,255,255,0.5)'; ctx.lineWidth = o2 ? 3 : 1.5; ctx.setLineDash(o2 ? [] : [4, 5]); ctx.beginPath(); ctx.arc(p[0], p[1], m.r * 1.2 + (o2 ? Math.sin(selT * 5) * 1.5 : 0), 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
        if (sel) { const m = MUS.find((q) => q.id === sel), p = d3 ? P3(L3[m.id][0][L3[m.id][0].length - 1]) : P(m.p[m.p.length - 1][0], m.p[0][1]); if (N) lab(m.n, clamp(p[0], 420, 580), p[1] - m.r * 1.2 - ls * 1.3, { tx: p[0], ty: p[1] - m.r * 1.2, color: '#ffe08a' }); else lab(m.n, p[0] + 150, p[1], { tx: p[0] + m.r * 1.2, ty: p[1], color: '#ffe08a' }); }
        else A.text(ctx, 'Atinge un cerc', cx, N ? 606 : 592, { size: ls, color: 'rgba(255,255,255,0.75)' });
        const facts = ['cel mai mic: în ureche', 'cel mai mare: fesierul', 'cel mai harnic: inima'];
        if (N) {
          A.text(ctx, '600+ mușchi', 500, -44, { size: ls * 1.5, color: '#ffb0b8' }); A.text(ctx, 'aproape jumătate din greutatea ta', 500, -44 + ls * 1.5, { size: ls * 0.9 });
          facts.forEach((s, i) => A.text(ctx, s, 500, 606 + ls * 1.4 * (i + 1), { size: ls * 0.92 }));
        } else {
          A.text(ctx, '600+ mușchi', 160, 120, { size: ls * 1.8, color: '#ffb0b8' }); A.text(ctx, 'aproape jumătate', 160, 120 + ls * 1.9, { size: ls * 0.95 }); A.text(ctx, 'din greutatea ta', 160, 120 + ls * 3.2, { size: ls * 0.95 });
          facts.forEach((s, i) => A.text(ctx, s, 850, 120 + i * ls * 1.8, { size: ls }));
          ctx.font = A.font(ls); heartIcon(ctx, 850 + ctx.measureText(facts[2]).width / 2 + ls * 0.8, 120 + 2 * ls * 1.8, ls * 0.45, '#e8394f');
        }
      }
      setMode('arm');
      return { frame: function (dt, t) { ctx = api.ctx; V = mode === 'arm' ? mkView(api, [0, 0, 1000, 600], [100, -45, 690, 700]) : mkView(api, [0, 0, 1000, 600], [290, -70, 420, 770]);
        rot = mode === 'arm' ? 1.57 - 0.25 + Math.sin(t * 0.3) * 0.08 : A.damp(rot, sel === 'glute' || sel === 'calf' ? Math.PI - 0.35 : Math.sin(t * 0.35) * 0.16, 3.5, dt);
        d3 = G.desen(dt, (c) => {
          if (mode === 'arm') {
            const k = 600 * V.k, s = V.fwd(392, 196), up = ang > 0.5, e = ang * 1.95;
            c.stare({ show: { muschi: 1, schelet: 1, creier: 'eye.*' }, hi: 'upper_arm_muscles_r', dim: 0.5, zona: ang * (1 + wt * 0.5) * 0.8 > 0.5 || up ? [2, -0.032, 1] : [2, -1, -0.032], bend: e, brat: 1, wt: wt, rot: rot });
            return { pas: 0, plan: { k: k, x0: s[0] + 0.02 * k, y0: s[1] + 1.4 * k, d: 3.4 } };
          }
          const k = 326 * V.k, o = V.fwd(500, 0), m = sel && L3[sel];
          c.stare({ show: sel === 'heart' ? { muschi: 'ghost', schelet: 'ribs.*|sternum|spine.*', altele: 'heart' } : sel === 'face' ? { muschi: 1, schelet: 1, piele: 1 } : { muschi: 1, schelet: 1, creier: 'eye.*' }, hi: m ? m[1] : '', dim: m && m[1] ? 0.45 : 0, zona: null, bend: 0, brat: 0, rot: rot });
          return { pas: 0, plan: { k: k, x0: o[0], y0: o[1] + 1.76 * k, d: 5 } };
        });
        if (d3 && !G.ok) return;
        if (!d3) A.scene(ctx, api.W, api.H, 'body');
        ctx.save(); V.apply(ctx); if (d3) { api.gol.save(); V.apply(api.gol); } if (mode === 'arm') drawArm(dt, t); else drawBody(dt, t); ctx.restore(); if (d3) api.gol.restore(); } };
    }
  });
})();
