/* Modul: Digestia — ilustrație anatomică (stil atlas pentru copii) */
(function () {
  const A = window.Art, C = A.C, TAU = A.TAU;
  const clamp = A.clamp, lerp = A.lerp;
  const fmt = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 1 : d });
  function polyAt(poly, u) {                       // poly: {pts, cum, len, closed}
    const d = clamp(u, 0, 1) * poly.len; let i = 1;
    while (i < poly.cum.length - 1 && poly.cum[i] < d) i++;
    const k = (d - poly.cum[i - 1]) / ((poly.cum[i] - poly.cum[i - 1]) || 1);
    return { x: lerp(poly.pts[i - 1][0], poly.pts[i][0], k), y: lerp(poly.pts[i - 1][1], poly.pts[i][1], k), i: i - 1 };
  }
  function mkPoly(pts, closed) {
    const P = pts.slice(); if (closed) P.push(pts[0]);
    const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { pts: P, cum: cum, len: cum[cum.length - 1] };
  }
  /* mărul desenat (nu emoji): corp roșu cu volum, codiță, frunză */
  /* mâncarea e personajul care călătorește: înghițitura are față, iar expresia spune ce i se întâmplă */
  function face(ctx, x, y, s, k) { if (Art.REAL) return;
    ctx.save(); ctx.strokeStyle = ctx.fillStyle = '#3a1020'; ctx.lineWidth = Math.max(1, s * 0.3); ctx.lineCap = 'round';
    for (const q of [-1, 1]) { ctx.beginPath(); if (k === 'ametit') { ctx.moveTo(x + q * s - s * 0.35, y - s * 0.3); ctx.lineTo(x + q * s + s * 0.35, y + s * 0.3); ctx.moveTo(x + q * s + s * 0.35, y - s * 0.3); ctx.lineTo(x + q * s - s * 0.35, y + s * 0.3); ctx.stroke(); } else { ctx.ellipse(x + q * s, y, s * 0.3, s * 0.42, 0, 0, Math.PI * 2); ctx.fill(); } }
    ctx.beginPath(); if (k === 'uimit') { ctx.ellipse(x, y + s * 1.1, s * 0.34, s * 0.44, 0, 0, Math.PI * 2); ctx.fill(); } else if (k === 'ametit') { ctx.moveTo(x - s * 0.7, y + s * 1.1); ctx.quadraticCurveTo(x - s * 0.3, y + s * 0.7, x, y + s * 1.1); ctx.quadraticCurveTo(x + s * 0.3, y + s * 1.5, x + s * 0.7, y + s * 1.1); ctx.stroke(); } else { ctx.arc(x, y + s * 0.5, s * 0.65, 0.3, Math.PI - 0.3); ctx.stroke(); } ctx.restore();
  }
  function bite(ctx, x, y, r, col, k) { A.cut(ctx, (c) => c.arc(x, y, r, 0, Math.PI * 2), col, { box: [x - r, y - r, x + r * 0.8, y + r], dark: 0.4, light: 0.4, line: '#4a1526', lw: Math.max(1.6, r * 0.12) }); if (k) face(ctx, x, y - r * 0.12, r * 0.34, k); }
  function apple(ctx, x, y, r, _b) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.62);
    ctx.bezierCurveTo(r * 0.35, -r * 1.05, r * 1.08, -r * 0.8, r * 1.0, -r * 0.05);
    ctx.bezierCurveTo(r * 0.95, r * 0.65, r * 0.45, r * 1.02, r * 0.12, r * 0.9);
    ctx.quadraticCurveTo(0, r * 0.84, -r * 0.12, r * 0.9);
    ctx.bezierCurveTo(-r * 0.45, r * 1.02, -r * 0.95, r * 0.65, -r * 1.0, -r * 0.05);
    ctx.bezierCurveTo(-r * 1.08, -r * 0.8, -r * 0.35, -r * 1.05, 0, -r * 0.62); ctx.closePath();
    ctx.fillStyle = '#e03a34'; ctx.fill(); A.grainFill(ctx, -r * 0.7, -r * 0.8, r * 0.9, r, { dark: 0.5, light: 0.35 }); ctx.strokeStyle = '#4a1526'; ctx.lineWidth = Math.max(1.6, r * 0.1); ctx.stroke(); face(ctx, 0, r * 0.05, r * 0.3, 'vesel');
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.45, -r * 0.35, r * 0.18, r * 0.1, -0.7, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = Math.max(1.5, r * 0.1); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -r * 0.6); ctx.quadraticCurveTo(r * 0.05, -r * 0.95, r * 0.2, -r * 1.15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.12, -r * 0.92); ctx.quadraticCurveTo(r * 0.55, -r * 1.35, r * 0.85, -r * 1.0); ctx.quadraticCurveTo(r * 0.45, -r * 0.8, r * 0.12, -r * 0.92); ctx.fillStyle = '#4e9a3a'; ctx.fill();
    ctx.restore();
  }

  /* ---------- fața copilului (coordonate în raze de cap: centrul capului = 0,0) ----------
     f = { gx, gy: privirea (-1..1), open: deschiderea ochilor (0..1), chew: 0..1, ym: înălțimea gurii } */
  function childFace(ctx, hx, hy, hr, f, t) { window.People.head(ctx, hx, hy, hr, t, { age: 'child', hair: '#4a2530', skin: '#f0b48a', look: [f.gx, f.gy], eyes: f.open, mouth: f.chew > 0.25 ? 'open' : 'smile', smile: 0.8 }); }

  defineModule({
    id: 'digestion', title: 'Digestia', sub: 'Drumul unei mese prin corp',
    start: function (api) {
      let ctx = api.ctx; const G = api.scena('digestie-app');
      const KF = 0.9; /* cât din înălțime ocupă copilul, ca să i se vadă capul */
      let u = 0, playing = false;
      const PTS = [[0, -0.88], [0, -0.5], [0.1, -0.4], [0.18, -0.3], [0.08, -0.24], [-0.18, -0.15], [0.18, -0.12], [0.18, -0.04], [-0.18, -0.01], [-0.18, 0.07], [0.18, 0.1], [0.18, 0.18], [-0.18, 0.21], [-0.18, 0.28], [-0.3, 0.3], [-0.3, -0.2], [0.3, -0.2], [0.3, 0.3], [0.0, 0.5], [0.0, 0.64]];
      const poly = mkPoly(PTS, false);
      const ST = [
        { n: 'Gura', a: 0, b: 0.05, h: 'câteva secunde', t: 'Dinții taie și macină mâncarea, iar saliva începe să descompună amidonul. Mestecă bine!' },
        { n: 'Esofagul', a: 0.05, b: 0.13, h: '~10 secunde', t: 'Un tub muscular de ~25 cm. Mușchii lui împing mâncarea în jos prin mișcări de val (peristaltism) — ai putea mânca și cu capul în jos!' },
        { n: 'Stomacul', a: 0.13, b: 0.27, h: '2–4 ore', t: 'Un sac muscular care amestecă mâncarea cu acid puternic. Acidul omoară microbii; un strat de mucus îl apără de propriul acid.' },
        { n: 'Intestinul subțire', a: 0.27, b: 0.6, h: '3–5 ore', t: 'Are ~6 metri! Aici trec nutrienții din mâncare în sânge, prin milioane de „degețele” mici (vilozități).' },
        { n: 'Intestinul gros', a: 0.6, b: 0.97, h: '10–60 de ore', t: 'Are ~1,5 metri. Absoarbe apa și sărurile, iar bacteriile bune de aici ne ajută. Ce rămâne iese din corp.' },
        { n: 'Afară', a: 0.97, b: 1.0, h: '—', t: 'Drumul complet durează 1–3 zile!' }
      ];
      const stOf = (x) => ST.findIndex((s) => x >= s.a && x < s.b) < 0 ? ST.length - 1 : ST.findIndex((s) => x >= s.a && x < s.b);
      let lastSt = -1, lookAt = null;
      const gaze = { x: 0, y: 0.1, tx: 0, ty: 0.1, next: 1 }, blink = { wait: 1.5, ph: -1 };
      const FR = []; for (let i = 0; i < 18; i++) FR.push({ a: i * 2.399, r: 0.25 + 0.75 * ((i * 0.618) % 1), k: (i * 0.37) % 1, sp: 0.5 + ((i * 0.29) % 1) });
      const r1 = api.row('');
      const bE = api.button(r1, '🍎 Mănâncă', () => { u = 0; playing = true; bE.innerHTML = '🍎 Mănâncă din nou'; lastSt = -1; });
      const sl = api.slider(r1, { label: 'Timpul după masă', min: 0, max: 1, step: 0.001, value: 0, fmt: () => timeText(), onInput: (v) => { u = v; playing = false; } });
      const info = document.createElement('div'); info.className = 'mod-readout'; r1.appendChild(info);
      function timeText() {
        const i = stOf(u), s = ST[i]; if (i === 0) return fmt(u / 0.05 * 20, 0) + ' secunde'; if (i === 1) return fmt(20 + (u - 0.05) / 0.08 * 10, 0) + ' secunde';
        const hrs = i === 2 ? lerp(0, 3, (u - 0.13) / 0.14) : i === 3 ? 3 + lerp(0, 4, (u - 0.27) / 0.33) : 7 + lerp(0, 24, (u - 0.6) / 0.37);
        return hrs < 1 ? fmt(hrs * 60, 0) + ' minute' : fmt(hrs, 1) + ' ore';
      }
      api.say('Apasă <b>Mănâncă</b> și urmărește un măr pe tot drumul prin corp, sau trage de glisor. Atinge un organ ca să afli ce face.', 12000);
      api.pointer({ down: (x, y) => { lookAt = { x: x, y: y, until: lastT + 2.5 }; const U = api.unit * KF, mx = (x - api.cx) / U, my = (y - api.cy - api.unit * 0.13) / U; let best = 0, bd = 1e9; for (let i = 0; i < poly.pts.length; i++) for (let k = 0; k < 8; k++) { const q = polyAt(poly, (poly.cum[i] + (poly.cum[Math.min(i + 1, poly.cum.length - 1)] - poly.cum[i]) * k / 8) / poly.len); const d = Math.hypot(q.x - mx, q.y - my); if (d < bd) { bd = d; best = (poly.cum[i]) / poly.len; } } if (G.ok) { bd = 1; for (let i = 0; i <= 160; i++) { const q = G.pj(G.ctl.drum(i / 160 * 0.999)), d = Math.hypot(q[0] - x, q[1] - y) / U; if (d < bd) { bd = d; best = i / 160 * 0.999; } } if (bd > 0.09) return; } if (bd < 0.16) { const s = ST[stOf(best)]; api.say('<b>' + s.n + '</b> · ' + s.h + '. ' + s.t, 12000); } } });

      /* drumuri netede pentru desen (aceleași puncte ca traseul mâncării) */
      const SMALL = A.pathSampler(PTS.slice(4, 15), false, 14);
      const LARGE = A.pathSampler(PTS.slice(14), false, 14);
      /* tub muscular cu grosime variabilă (unde de peristaltism care se propagă) */
      function gut(X, Y, U, smp, w, col, t, o) {
        const n = Math.max(40, Math.round(smp.len * 90)), P = [];
        for (let i = 0; i <= n; i++) {
          const k = i / n, p = smp.at(k);
          const wave = Math.sin(k * smp.len * (o.freq || 40) - t * (o.speed || 3));
          const haus = o.haustra ? 0.14 * Math.abs(Math.sin(k * smp.len * 55)) : 0;
          P.push([X(p.x), Y(p.y), w * U * (1 + (o.amp || 0.12) * wave + haus)]);
        }
        ctx.save(); ctx.lineCap = 'round';
        for (const pass of [0, 1, 2]) {
          for (let i = 0; i < n; i++) {
            const a = P[i], b = P[i + 1], ww = (a[2] + b[2]) / 2;
            ctx.beginPath();
            if (pass === 2) { ctx.moveTo(a[0] + ww * 0.2, a[1] + ww * 0.24); ctx.lineTo(b[0] + ww * 0.2, b[1] + ww * 0.24); ctx.strokeStyle = 'rgba(110,30,60,0.2)'; ctx.lineWidth = ww * 0.42; }
            else { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = pass === 0 ? '#4a1526' : col; ctx.lineWidth = pass === 0 ? ww + A.lineW(U) * 2.8 : ww; }
            ctx.stroke();
          }
          /* inelele haustrelor (intestinul gros) */
          if (pass === 1 && o.haustra) { ctx.strokeStyle = A.rgba(A.shade(col, -0.35), 0.6); ctx.lineWidth = 1.5; for (let i = 3; i < n; i += 4) { const a = P[i], b = P[Math.min(n, i + 1)], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, r = a[2] * 0.48; ctx.beginPath(); ctx.moveTo(a[0] + Math.cos(ang) * r, a[1] + Math.sin(ang) * r); ctx.lineTo(a[0] - Math.cos(ang) * r, a[1] - Math.sin(ang) * r); ctx.stroke(); } }
        }
        ctx.restore();
      }
      /* silueta unui copil (proporții de copil: cap mare, umeri înguști) */
      function child(X, Y, U, face) {
        ctx.save();
        const skin = '#f0b48a', edge = '#b06a4a', LW = Math.max(1.5, U * 0.008), Q = (a) => a.map((p) => [X(p[0]), Y(p[1])]), mir = (a) => Q(a.concat(a.slice().reverse().map((p) => [-p[0], p[1]])));
        /* brațele, ridicate puțin în lături */
        for (const sg of [-1, 1]) {
          A.cut(ctx, Q([[0.28, -0.69], [0.4, -0.64], [0.48, -0.44], [0.56, -0.12], [0.62, 0.16], [0.6, 0.24], [0.53, 0.25], [0.47, 0.02], [0.38, -0.26], [0.3, -0.44]].map((p) => [p[0] * sg, p[1]])), skin, { line: edge, lw: LW, dark: 0.34 });
          A.cut(ctx, Q([[0.52, 0.2], [0.49, 0.28], [0.47, 0.35], [0.5, 0.36], [0.54, 0.31], [0.55, 0.42], [0.6, 0.45], [0.65, 0.42], [0.66, 0.3], [0.62, 0.19]].map((p) => [p[0] * sg, p[1]])), skin, { line: edge, lw: LW, dark: 0.3 });
        }
        /* trunchiul */
        A.cut(ctx, mir([[0.09, -0.8], [0.14, -0.73], [0.34, -0.7], [0.42, -0.6], [0.41, -0.3], [0.37, 0.05], [0.39, 0.4], [0.42, 0.8], [0.43, 1.3]]), skin, { t: 0.45, box: [X(-0.4), Y(-0.7), X(0.45), Y(0.6)], line: edge, lw: LW, dark: 0.36, light: 0.34 });
        /* pantalonii scurți, cu elastic și șnur */
        A.cut(ctx, (c) => { c.moveTo(X(-0.43), Y(0.78)); c.quadraticCurveTo(X(0), Y(0.84), X(0.43), Y(0.78)); c.lineTo(X(0.5), Y(1.4)); c.lineTo(X(-0.5), Y(1.4)); c.closePath(); }, '#2f6e8f', { box: [X(-0.3), Y(0.75), X(0.4), Y(1.3)], line: '#1c4660', lw: LW });
        ctx.strokeStyle = '#fbf0d4'; ctx.lineWidth = U * 0.022; ctx.beginPath(); ctx.moveTo(X(-0.43), Y(0.815)); ctx.quadraticCurveTo(X(0), Y(0.875), X(0.43), Y(0.815)); ctx.stroke();
        /* fereastra spre burtică */
        A.cut(ctx, mir([[0.08, -0.68], [0.25, -0.63], [0.35, -0.44], [0.345, 0.0], [0.36, 0.4], [0.28, 0.66], [0.1, 0.73]]), '#6d2a48', { box: [0, Y(0.7), 0, Y(-0.7)], dark: 0.5, light: 0.1, line: '#ffe3c4', lw: Math.max(3, U * 0.022) });
        /* gâtul */
        const hx = X(0), hy = Y(-1.0), hr = U * 0.2;
        A.cut(ctx, mir([[0.07, -0.9], [0.066, -0.8], [0.1, -0.73]]), '#e09c72', { t: 0.3, box: [0, Y(-0.72), 0, Y(-0.9)], dark: 0.4, light: 0 });
        childFace(ctx, hx, hy, hr, face, lastT);
        ctx.restore();
        return { hx: hx, hy: hy, hr: hr };
      }

      let lastT = 0;
      function frame(dt, t) {
        lastT = t;
        if (playing) { u = Math.min(1, u + dt * 0.045); sl.set(u); if (u >= 1) playing = false; }
        const U = api.unit * KF, cx = api.cx, cy = api.cy + api.unit * 0.13, X = (x) => cx + x * U, Y = (y) => cy + y * U;
        const p = polyAt(poly, u), si = stOf(u), pk = U * 2.286, HI = ['tongue', 'esophagus|pharynx', 'stomach', 'small_intestine', 'colon', 'colon'];
        const d3 = G.desen(dt, (c) => { const act = u > 0.001; c.stare({ show: { digestie: 1, piele: 'ghost' }, hi: act ? HI[si] : '', dim: act ? 0.42 : 0, u: Math.min(u, 0.9999), si: Math.min(si, 4), sw: si === 1 && act ? 1.47 - (t * 0.14 % 0.34) : -1, rot: Math.sin(t * 0.3) * 0.16 }); return { pas: 0, plan: { k: pk, x0: cx, y0: cy - 0.88 * U + 1.535 * pk, d: 3.2 } }; });
        if (d3 && !G.ok) return;
        if (d3) { ctx = api.gol; const q = G.pj(G.ctl.drum(Math.min(u, 0.9999))); p.x = (q[0] - cx) / U; p.y = (q[1] - cy) / U; }
        A.scene(ctx, api.W, api.H, 'body');
        /* gura: se mișcă atunci când mestecă */
        const chew = si === 0 && u > 0.002 ? 0.5 + 0.5 * Math.sin(t * 12) : 0;
        /* fața: clipit din când în când și privire care se mută lin (spre măr când mănâncă) */
        const hx = X(0), hy = Y(-1.0), hr = U * 0.2;
        let tx = null, ty = null;
        if (si === 0 && (playing || u > 0)) { tx = X(p.x); ty = Y(p.y) + U * 0.07 * (1 - clamp(u / 0.03, 0, 1)); }
        else if (playing) { tx = X(p.x); ty = Y(p.y); }
        else if (lookAt && t < lookAt.until) { tx = lookAt.x; ty = lookAt.y; }
        if (tx !== null) { const dx = tx - hx, dy = ty - hy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (hr * 2.2)); gaze.tx = dx / d * k; gaze.ty = clamp(dy / d * k, -1, 1); gaze.next = 0.8 + Math.random() * 1.5; }
        else { gaze.next -= dt; if (gaze.next <= 0) { const r = Math.random(); gaze.tx = r < 0.45 ? 0 : (Math.random() * 2 - 1) * 0.85; gaze.ty = r < 0.45 ? 0.1 : (Math.random() * 2 - 1) * 0.55; gaze.next = 1.2 + Math.random() * 2.6; } }
        gaze.x = A.damp(gaze.x, gaze.tx, 9, dt); gaze.y = A.damp(gaze.y, gaze.ty, 9, dt);
        blink.wait -= dt;
        if (blink.wait <= 0 && blink.ph < 0) { blink.ph = 0; blink.wait = (Math.random() < 0.18 ? 0.25 : 2.2 + Math.random() * 3.5); }
        let open = 1; if (blink.ph >= 0) { blink.ph += dt / 0.17; open = blink.ph >= 1 ? 1 : 1 - Math.sin(Math.PI * blink.ph); if (blink.ph >= 1) blink.ph = -1; }
        const head = child(X, Y, U, { gx: gaze.x, gy: gaze.y, open: open, chew: chew, ym: (Y(-0.88) - hy) / hr });

        /* ficatul (în spatele stomacului) și vezica biliară */
        ctx.save();
        { const Q = (a) => a.map((p) => [X(p[0]), Y(p[1])]), lw = Math.max(1.5, U * 0.008);
          A.cut(ctx, Q([[-0.31, -0.5], [-0.2, -0.61], [0.0, -0.6], [0.16, -0.54], [0.06, -0.44], [-0.1, -0.37], [-0.2, -0.27], [-0.31, -0.27]]), '#a8473a', { line: '#5c1f22', lw: lw });
          ctx.strokeStyle = '#7c2f2c'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(X(-0.03), Y(-0.6)); ctx.quadraticCurveTo(X(0.0), Y(-0.5), X(-0.05), Y(-0.4)); ctx.stroke();
          /* pancreasul, ca un știulete galben sub stomac */
          A.cut(ctx, Q([[-0.12, -0.25], [0.02, -0.28], [0.18, -0.26], [0.27, -0.3], [0.26, -0.24], [0.1, -0.2], [-0.08, -0.19]]), '#edb85a', { line: '#9a6420', lw: lw * 0.8 }); }
        A.cut(ctx, [[X(-0.16), Y(-0.36)], [X(-0.11), Y(-0.33)], [X(-0.09), Y(-0.26)], [X(-0.14), Y(-0.24)], [X(-0.18), Y(-0.29)]], '#6fa04a', { line: '#33521f', lw: Math.max(1.5, U * 0.007) });
        ctx.restore();

        /* intestinul gros (cadru) și intestinul subțire (ghem), cu peristaltism */
        gut(X, Y, U, LARGE, 0.1, '#d98f5c', t, { haustra: true, amp: 0.05, freq: 18, speed: 1.2 });
        gut(X, Y, U, SMALL, 0.062, '#f4a3a0', t, { amp: 0.14, freq: 45, speed: 3 });
        /* esofagul */
        const esoK = si === 1 ? 1 : 0;
        A.tube(ctx, [[X(0), Y(-0.79)], [X(0), Y(-0.68)], [X(0.0), Y(-0.52)], [X(0.07), Y(-0.43)]], U * (0.045 + 0.012 * esoK * Math.max(0, Math.sin(t * 6))), '#d98a8a', { gloss: 0.25 });
        /* stomacul: sac muscular în formă de J, cu pliuri (rugae) */
        const scx = X(0.12), scy = Y(-0.37);
        const churn = si === 2 ? Math.sin(t * 2.4) * 0.04 : 0;
        ctx.save(); ctx.translate(scx, scy); ctx.rotate(0.6); ctx.scale(1 + churn, 1 - churn);
        const sw = U * 0.2, sh = U * 0.13;
        const stomachPath = () => { ctx.beginPath(); ctx.moveTo(-sw * 0.55, -sh * 0.9); ctx.bezierCurveTo(-sw * 0.1, -sh * 1.3, sw * 0.9, -sh * 1.2, sw * 1.02, -sh * 0.1); ctx.bezierCurveTo(sw * 1.05, sh * 0.8, sw * 0.4, sh * 1.15, -sw * 0.25, sh * 0.95); ctx.bezierCurveTo(-sw * 0.8, sh * 0.8, -sw * 1.1, sh * 0.35, -sw * 1.0, -sh * 0.15); ctx.bezierCurveTo(-sw * 0.95, -sh * 0.5, -sw * 0.75, -sh * 0.55, -sw * 0.55, -sh * 0.9); ctx.closePath(); };
        stomachPath(); ctx.fillStyle = '#ee8a84'; ctx.fill(); A.grainFill(ctx, -sw * 0.8, -sh, sw * 0.7, sh, { dark: 0.42, light: 0.32 }); ctx.strokeStyle = '#8c2c48'; ctx.lineWidth = Math.max(2, U * 0.01); ctx.stroke();
        /* tăietura: se văd cutele și sucul dinăuntru */
        ctx.save(); ctx.scale(0.8, 0.74); ctx.translate(0, sh * 0.04); stomachPath(); ctx.restore(); ctx.fillStyle = '#a63a52'; ctx.fill(); A.grainFill(ctx, 0, sh, 0, -sh, { dark: 0.4, light: 0 });
        ctx.save(); ctx.clip(); ctx.strokeStyle = '#d9687a'; ctx.lineCap = 'round'; ctx.lineWidth = U * 0.011;
        for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-sw, i * sh * 0.27); for (let q = -0.8; q <= 1.01; q += 0.2) ctx.lineTo(q * sw, i * sh * 0.27 + Math.sin(q * 9 + i * 2 + t * 0.8) * sh * 0.07); ctx.stroke(); }
        ctx.restore(); ctx.restore();

        /* mâncarea */
        const foodCol = si === 0 ? '#e83a3a' : si === 1 ? '#d9563a' : si === 2 ? '#d8b88a' : si === 3 ? '#e8d4a8' : '#9a6a3a';
        if (si === 3) for (let i = 0; i < 6; i++) { const q = polyAt(poly, clamp(u - i * 0.012, 0, 1)); bite(ctx, X(q.x), Y(q.y), U * 0.026 * (1 - i * 0.1), foodCol, ''); }
        if (si === 0) apple(ctx, X(p.x), Y(p.y) + U * 0.07 * (1 - clamp(u / 0.03, 0, 1)), U * 0.05 * (1 - 0.35 * clamp(u / 0.05, 0, 1)));
        else if (si === 1) { bite(ctx, X(p.x), Y(p.y), U * 0.04, '#e8654f', 'uimit'); }
        else if (si !== 2) { bite(ctx, X(p.x), Y(p.y), U * 0.038, foodCol, 'vesel'); }
        else {
          /* în stomac mărul se sparge în bucăți, se amestecă cu acid și devine pastă */
          const k = clamp((u - ST[2].a) / (ST[2].b - ST[2].a), 0, 1), ent = polyAt(poly, ST[2].a + 0.008);
          const cs = Math.cos(0.6), sn = Math.sin(0.6);
          ctx.save(); ctx.fillStyle = 'rgba(190,220,80,' + 0.28 * k + ')'; ctx.beginPath(); ctx.ellipse(scx, scy, U * 0.19, U * 0.12, 0.6, 0, TAU); ctx.fill(); ctx.restore();
          if (k < 0.12) { bite(ctx, lerp(X(ent.x), scx, k / 0.12 * 0.5), lerp(Y(ent.y), scy, k / 0.12 * 0.5), U * 0.046, '#e8553c', 'uimit'); }
          else {
            const m = clamp((k - 0.12) / 0.5, 0, 1);                          // 0 → bucăți mari, 1 → împrăștiate și mici
            for (let i = 0; i < FR.length; i++) {
              const f = FR[i], px0 = lerp(X(ent.x), scx, 0.5), py0 = lerp(Y(ent.y), scy, 0.5);
              const lx = Math.cos(f.a + t * 0.4 * f.sp) * f.r * U * 0.17, ly = Math.sin(f.a + t * 0.4 * f.sp) * f.r * U * 0.09;
              const tx = scx + lx * cs - ly * sn, ty = scy + lx * sn + ly * cs, e = 1 - Math.pow(1 - m, 2);
              const sz = U * (0.03 + 0.02 * f.k) * (1 - 0.62 * clamp((k - 0.2) / 0.8, 0, 1));
              const mush = clamp((k - 0.25) / 0.6, 0, 1);
              const col = 'rgb(' + Math.round(lerp(f.k > 0.5 ? 222 : 245, 214, mush)) + ',' + Math.round(lerp(f.k > 0.5 ? 60 : 226, 184, mush)) + ',' + Math.round(lerp(f.k > 0.5 ? 55 : 190, 138, mush)) + ')';
              const fx = lerp(px0, tx, e), fy = lerp(py0, ty, e);
              ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(fx, fy, sz, sz * 0.8, f.a, 0, TAU); ctx.fill(); ctx.strokeStyle = '#4a1526'; ctx.lineWidth = Math.max(1.3, sz * 0.14); ctx.stroke(); if (i < 3 && sz > U * 0.02) face(ctx, fx, fy - sz * 0.1, sz * 0.32, mush > 0.35 ? 'ametit' : 'uimit');
            }
            /* bule de acid (explică amestecul cu acidul gastric) */
            for (let i = 0; i < 7; i++) { const ph = ((t * 0.5 + i / 7) % 1), bx = scx + Math.sin(i * 5.1) * U * 0.12, by = scy + U * 0.06 - ph * U * 0.14; ctx.strokeStyle = 'rgba(200,235,100,' + 0.7 * (1 - ph) * clamp(k * 2, 0, 1) + ')'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 3), 0, TAU); ctx.stroke(); }
            ctx = api.ctx; if (k > 0.2) A.label(ctx, 'acid + mișcări → pastă (chim)', X(0.36), Y(-0.37), { size: A.labelSize(U), align: 'left', color: '#e2f5a0', bg: A.LABEL_BG });
          }
        }
        /* nutrienți care trec în sânge (intestinul subțire) */
        if (si === 3) for (let i = 0; i < 10; i++) { const k = ((t * 0.8 + i / 10) % 1); ctx.fillStyle = 'rgba(220,60,70,' + (1 - k) + ')'; ctx.beginPath(); ctx.arc(X(p.x) + 0.14 * U * k * (i % 2 ? 1 : -1), Y(p.y) - 0.02 * U * k, Math.max(3.5, U * 0.014), 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(74,21,38,' + (1 - k) + ')'; ctx.lineWidth = 1.5; ctx.stroke(); }
        ctx = api.ctx;
        const fsm = A.labelSize(U), LW = A.lineW(U);
        if (si === 3) A.label(ctx, 'nutrienți → sânge', X(0.42), Y(p.y), { size: fsm, align: 'left', color: '#ffc2c8', bg: A.LABEL_BG });
        if (si === 4) A.label(ctx, 'apa → sânge', X(0.42), Y(-0.1), { size: fsm, align: 'left', color: '#bfe6ff', bg: A.LABEL_BG });
        /* etichete */
        const lb = { size: A.labelSize(U), bg: A.LABEL_BG };
        if (d3) { const Q = (x, y, z) => G.pj(G.ctl.punct(new G3.T.Vector3(x, y, z))), E = [['Gura', -0.2, -0.88, 0, 1.53, 0.07], ['Esofag', -0.2, -0.65, 0, 1.43, -0.012], ['Stomac', 0.44, -0.52, 0.085, 1.19, 0.05], ['Intestin subțire', -0.44, 0.08, -0.04, 1.04, 0.07], ['Intestin gros', 0.44, 0.3, 0.1, 1.0, 0.03]]; for (const e of E) { const q = Q(e[3], e[4], e[5]); A.label(ctx, e[0], X(e[1]), Y(e[2]), Object.assign({ align: e[1] < 0 ? 'right' : 'left', tx: q[0], ty: q[1] }, lb)); } }
        else {
        A.label(ctx, 'Gura', X(-0.2), Y(-0.88), Object.assign({ align: 'right', tx: X(-0.06), ty: Y(-0.88) }, lb));
        A.label(ctx, 'Esofag', X(-0.2), Y(-0.65), Object.assign({ align: 'right', tx: X(-0.03), ty: Y(-0.65) }, lb));
        A.label(ctx, 'Stomac', X(0.44), Y(-0.52), Object.assign({ align: 'left', tx: X(0.24), ty: Y(-0.43) }, lb));
        A.label(ctx, 'Intestin subțire', X(-0.44), Y(0.08), Object.assign({ align: 'right', tx: X(-0.2), ty: Y(0.04) }, lb));
        A.label(ctx, 'Intestin gros', X(0.44), Y(0.3), Object.assign({ align: 'left', tx: X(0.33), ty: Y(0.3) }, lb));
        }
        if (si !== lastSt) { lastSt = si; if (playing) api.say('<b>' + ST[si].n + '</b> · ' + ST[si].h + '. ' + ST[si].t, 8000); }
        info.innerHTML = '<b>' + ST[si].n + '</b> · <b>' + timeText() + '</b> după masă' + (si === 3 ? ' · intestinul subțire are ~6 m' : '');
      }
      return { frame: frame };
    }
  });
})();
