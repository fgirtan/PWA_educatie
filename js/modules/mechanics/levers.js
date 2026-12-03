/* Modul: Pârghii și scripeți — cum ridici lucruri grele cu putere puțină */
(function () {
  const A = window.Art, TAU = Math.PI * 2, PI = Math.PI, clamp = A.clamp, lerp = A.lerp;
  const GY = 510;                                   // linia solului (în desenul de 1000×600)
  const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /* ---------- peisajul: cer, dealuri îndepărtate, pajiște cu smocuri de iarbă ---------- */
  function land(ctx, x0, x1, y1, t) {
    A.cloud(ctx, 150 + Math.sin(t * 0.03) * 14, 70, 46, 0.85); A.cloud(ctx, 800 + Math.sin(t * 0.025 + 2) * 14, 120, 34, 0.7);
    const hill = (amp, f, off, c0, c1) => { const g = ctx.createLinearGradient(0, GY - amp, 0, GY); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, GY + 1); for (let x = x0; x <= x1 + 30; x += 30) ctx.lineTo(x, GY - amp * (0.45 + 0.4 * A.noise1(x * f + off) + 0.15 * A.noise1(x * f * 3.1 + off * 2))); ctx.lineTo(x1 + 30, GY + 1); ctx.fill(); };
    hill(120, 0.0016, 3, '#a9bfd6', '#bfd3e2'); hill(64, 0.003, 9, '#8fb596', '#a9c9a0');
    const K = window.Creatures; ctx.save(); ctx.globalAlpha = 0.92; K.draw('tree', ctx, 28, GY - 6, 92, t, { seed: 1 }); K.draw('conifer', ctx, 968, GY - 6, 110, t, { seed: 2 }); K.draw('tree', ctx, -160, GY - 6, 80, t, { seed: 3 }); K.draw('tree', ctx, 1150, GY - 6, 86, t, { seed: 4 }); ctx.restore();
    const g = ctx.createLinearGradient(0, GY, 0, GY + 200); g.addColorStop(0, '#84c05c'); g.addColorStop(0.15, '#69a94b'); g.addColorStop(1, '#46873a'); ctx.fillStyle = g; ctx.fillRect(x0, GY, x1 - x0, y1 - GY);
    ctx.lineCap = 'round';
    for (let r = 0; r < 6; r++) { const yy = GY + 2 + r * r * 6.5, sp = 7 + r * 5, hh = 3.5 + r * 2; ctx.strokeStyle = r % 2 ? 'rgba(52,112,44,0.34)' : 'rgba(150,204,104,0.38)'; ctx.lineWidth = 1 + r * 0.25; ctx.beginPath(); for (let x = Math.floor(x0 / sp) * sp; x < x1; x += sp) { const k = hash(x * 0.37 + r * 17); if (k < 0.3) continue; const bx = x + k * sp; ctx.moveTo(bx, yy); ctx.quadraticCurveTo(bx + (k - 0.6) * hh * 0.4, yy - hh * 0.6, bx + (k - 0.6) * hh, yy - hh); ctx.moveTo(bx + 2, yy); ctx.lineTo(bx + 2 + (k - 0.2) * hh * 0.8, yy - hh * 0.75); ctx.moveTo(bx - 2, yy); ctx.lineTo(bx - 2 - k * hh * 0.5, yy - hh * 0.6); } ctx.stroke(); }
  }
  /* ---------- lemn cu fibră ---------- */
  function wood(ctx, x, y, w, h, r, col, vert, seed) {
    ctx.save(); A.roundRectPath(ctx, x, y, w, h, r);
    const g = vert ? ctx.createLinearGradient(x, 0, x + w, 0) : ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, A.shade(col, 0.22)); g.addColorStop(0.45, col); g.addColorStop(1, A.shade(col, -0.3)); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = A.rgba('#5a3414', 0.28); ctx.lineWidth = 1;
    const n = Math.max(3, Math.round((vert ? w : h) / 5)), len = vert ? h : w;
    ctx.beginPath(); for (let i = 0; i < n; i++) { const o = (i + 0.5) / n * (vert ? w : h), k = hash(i + (seed || 0) * 7) - 0.5; if (vert) { ctx.moveTo(x + o, y); ctx.bezierCurveTo(x + o + k * 6, y + len * 0.3, x + o - k * 6, y + len * 0.7, x + o + k * 3, y + len); } else { ctx.moveTo(x, y + o); ctx.bezierCurveTo(x + len * 0.3, y + o + k * 5, x + len * 0.7, y + o - k * 5, x + len, y + o + k * 2); } } ctx.stroke();
    ctx.fillStyle = A.rgba('#5a3414', 0.3); for (let i = 0; i < 2; i++) { const kx = hash(i * 3 + (seed || 0)) * 0.8 + 0.1, ky = hash(i * 5 + 2 + (seed || 0)) * 0.5 + 0.25; ctx.beginPath(); if (vert) ctx.ellipse(x + w * ky, y + h * kx, 2.2, 4.5, 0, 0, TAU); else ctx.ellipse(x + w * kx, y + h * ky, 5, 2.2, 0, 0, TAU); ctx.fill(); }
    ctx.restore(); A.roundRectPath(ctx, x, y, w, h, r); ctx.strokeStyle = A.ink(col); ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
  }
  function bolt(ctx, x, y, r) { A.sphere(ctx, x, y, r, '#c3cad6', { rim: false }); ctx.strokeStyle = 'rgba(40,48,62,0.7)'; ctx.lineWidth = Math.max(1, r * 0.22); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - r * 0.5, y); ctx.lineTo(x + r * 0.5, y); ctx.stroke(); }
  /* țeavă metalică vopsită, între două puncte */
  function pipe(ctx, x0, y0, x1, y1, w, col) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = A.ink(col); ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / d, ny = -(x1 - x0) / d, s = (nx + ny > 0 ? -1 : 1) * w * 0.22; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = Math.max(1, w * 0.2); ctx.beginPath(); ctx.moveTo(x0 + nx * s, y0 + ny * s); ctx.lineTo(x1 + nx * s, y1 + ny * s); ctx.stroke(); ctx.restore(); }

  /* ---------- scripetele: roată metalică cu canal pentru frânghie ---------- */
  function wheel(ctx, x, y, r, rot) {
    ctx.save();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#eef2f7'); g.addColorStop(0.55, '#aab4c4'); g.addColorStop(1, '#5d6779'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#444d5e'; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.arc(x, y, r * 0.93, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r * 0.82, PI * 1.05, PI * 1.6); ctx.stroke();
    ctx.fillStyle = 'rgba(40,48,64,0.55)'; for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, r * 0.15, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#5d6779'; ctx.beginPath(); ctx.arc(x, y, r * 0.26, 0, TAU); ctx.fill(); bolt(ctx, x, y, r * 0.15);
    ctx.restore();
  }
  /* suportul scripetelui (două plăci de oțel) — de la (x, y0) la axul din (x, y1) */
  function hanger(ctx, x, y0, y1, r) { ctx.save(); const w = r * 0.5, top = Math.min(y0, y1), h = Math.abs(y1 - y0) + r * 0.34; A.roundRectPath(ctx, x - w / 2, top - (y1 < y0 ? r * 0.34 : 0), w, h, w * 0.4); const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#7d8798'); g.addColorStop(0.4, '#a9b3c3'); g.addColorStop(1, '#4b5464'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#363d4b'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore(); }
  /* frânghie răsucită de-a lungul căii curente */
  function rope(ctx, path, w, off) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = '#6f5326'; ctx.lineWidth = w + 2; ctx.stroke(); ctx.strokeStyle = '#d9b673'; ctx.lineWidth = w; ctx.stroke();
    ctx.lineCap = 'butt'; ctx.setLineDash([w * 0.5, w * 0.9]); ctx.lineDashOffset = off || 0; ctx.strokeStyle = 'rgba(120,84,34,0.65)'; ctx.lineWidth = w * 0.9; ctx.stroke();
    ctx.setLineDash([]); ctx.strokeStyle = 'rgba(255,240,200,0.3)'; ctx.lineWidth = w * 0.25; ctx.translate(-w * 0.2, -w * 0.2); path(); ctx.stroke(); ctx.restore();
  }
  /* ---------- pianul (pianină) ---------- */
  function piano(ctx, cx, top) {
    const w = 180, col = '#2c2422', x = cx - w / 2;
    for (const lx of [x + 6, x + w - 22]) { ctx.fillStyle = A.shade(col, -0.2); ctx.fillRect(lx, top + 112, 16, 12); ctx.fillStyle = '#8f96a3'; ctx.beginPath(); ctx.arc(lx + 8, top + 125, 4, 0, TAU); ctx.fill(); }
    A.roundRectPath(ctx, x, top + 6, w, 110, 6); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, A.shade(col, 0.22)); g.addColorStop(0.3, col); g.addColorStop(1, A.shade(col, -0.35)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#120d0c'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.save(); A.roundRectPath(ctx, x, top + 6, w, 110, 6); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.beginPath(); ctx.moveTo(x + 18, top); ctx.lineTo(x + 46, top); ctx.lineTo(x + 10, top + 120); ctx.lineTo(x - 18, top + 120); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.2; A.roundRectPath(ctx, x + 12, top + 16, w - 24, 34, 3); ctx.stroke(); A.roundRectPath(ctx, x + 12, top + 82, w - 24, 26, 3); ctx.stroke();
    A.roundRectPath(ctx, x - 5, top, w + 10, 9, 3); ctx.fillStyle = A.shade(col, 0.18); ctx.fill(); ctx.strokeStyle = '#120d0c'; ctx.lineWidth = 1.4; ctx.stroke();
    /* clapele */
    A.roundRectPath(ctx, x - 6, top + 56, w + 12, 22, 3); ctx.fillStyle = A.shade(col, 0.1); ctx.fill(); ctx.stroke();
    const kg = ctx.createLinearGradient(0, top + 59, 0, top + 74); kg.addColorStop(0, '#ffffff'); kg.addColorStop(1, '#ddd8cc'); ctx.fillStyle = kg; ctx.fillRect(x + 4, top + 59, w - 8, 15);
    ctx.strokeStyle = 'rgba(60,50,40,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < 21; i++) { const kx = x + 4 + i * (w - 8) / 21; ctx.moveTo(kx, top + 59); ctx.lineTo(kx, top + 74); } ctx.stroke();
    ctx.fillStyle = '#15110f'; for (let i = 1; i < 21; i++) { if (i % 7 === 3 || i % 7 === 0) continue; ctx.fillRect(x + 4 + i * (w - 8) / 21 - 2.6, top + 59, 5.2, 9); }
    ctx.fillStyle = '#d9b24a'; for (const dx of [-12, 0, 12]) { A.roundRectPath(ctx, cx + dx - 3, top + 110, 6, 9, 2); ctx.fill(); }
  }
  /* text pe mai multe rânduri, centrat; întoarce y-ul de după ultimul rând */
  function lines(ctx, s, x, y, maxW, size, o) {
    ctx.save(); ctx.font = A.font(size, 700); const out = []; let cur = '';
    for (const w of s.split(' ')) { const tt = cur ? cur + ' ' + w : w; if (cur && ctx.measureText(tt).width > maxW) { out.push(cur); cur = w; } else cur = tt; } if (cur) out.push(cur); ctx.restore();
    out.forEach((l, i) => A.text(ctx, l, x, y + i * size * 1.32, Object.assign({ size: size }, o))); return y + out.length * size * 1.32;
  }

  defineModule({
    id: 'levers', title: 'Pârghii și scripeți', sub: 'Cum ridici un elefant cu o mână',
    start: function (api) {
      const ctx = api.ctx; let mode = 'lever', piv = 0.5, ang = 0, angV = 0, ropes = 1, lift = 0, pull = 0, strain = 0;
      const rm = api.row(''), bs = {};
      [['lever', '⚖️ Pârghia'], ['pulley', '🏗️ Scripetele']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rl = api.row(''), rp = api.row('');
      api.slider(rl, { label: 'Unde e sprijinul', min: 0.12, max: 0.88, step: 0.01, value: piv, fmt: (v) => v < 0.35 ? 'aproape de elefant' : v > 0.65 ? 'aproape de copil' : 'la mijloc', onInput: (v) => { piv = v; } });
      [1, 2, 4].forEach((n) => api.button(rp, n === 1 ? '1 scripete' : n + ' scripeți', () => { ropes = n; lift = 0; api.say(n === 1 ? 'Cu <b>un scripete</b> fix doar schimbi direcția: tragi în jos ca să ridici în sus. Dar trebuie să tragi cu toată greutatea pianului.' : 'Cu <b>' + n + ' fire</b> care țin scripetele de jos, greutatea se împarte: tragi de <b>' + n + ' ori mai ușor</b>! Dar trebuie să tragi o funie de ' + n + ' ori mai lungă. Așa funcționează macaralele!'); }));
      const pb = api.button(rp, '💪 Trage de funie', () => {}); pb.addEventListener('pointerdown', () => { pull = 1; });
      const release = () => { pull = 0; }; window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
      api.onCleanup && api.onCleanup(() => { window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); });
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rl.style.display = m === 'lever' ? '' : 'none'; rp.style.display = m === 'pulley' ? '' : 'none'; api.say(m === 'lever' ? 'Un <b>balansoar</b> e o pârghie. Elefantul e greu, copilul e ușor. Dar dacă muți <b>sprijinul</b> aproape de elefant, copilul stă pe un braț foarte lung și îl poate ridica! „Dați-mi un punct de sprijin și voi mișca Pământul”, spunea <b>Arhimede</b>.' : 'Un <b>scripete</b> e o roată cu o funie. Ține apăsat pe <b>Trage de funie</b> și compară cât de greu e cu 1, 2 sau 4 scripeți.'); api.layout(); }
      setMode('lever');

      function lever(dt, t, fsz, topD) {
        const L = 760, x0 = 120, px = x0 + piv * L, py = 388, WE = 6, WK = 1;   // greutăți relative
        const tE = WE * (px - x0), tK = WK * (x0 + L - px), net = (tK - tE) / 2000;
        /* scândura se oprește când un capăt atinge pământul */
        const drop = GY - py - 14, aMax = Math.min(0.32, Math.asin(Math.min(1, drop / (x0 + L - px)))), aMin = -Math.min(0.32, Math.asin(Math.min(1, drop / (px - x0))));
        angV += net * dt * 3; angV *= Math.exp(-2.5 * dt); ang = clamp(ang + angV * dt, aMin, aMax); if (ang <= aMin || ang >= aMax) angV = 0;
        /* suportul: cadru metalic în A, cu umbră pe iarbă */
        A.groundShadow(ctx, px, GY + 2, 110, 10, 0.3);
        pipe(ctx, px - 62, GY, px + 62, GY, 9, '#3f6fb5'); pipe(ctx, px - 30, py + (GY - py) * 0.55, px + 30, py + (GY - py) * 0.55, 6, '#3f6fb5');
        pipe(ctx, px, py, px - 56, GY, 11, '#4a7fcc'); pipe(ctx, px, py, px + 56, GY, 11, '#4a7fcc');
        ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
        const xl = x0 - px, xr = x0 + L - px;
        /* mânerele (în spatele scândurii) */
        for (const hx of [xr - 104]) { pipe(ctx, hx, -8, hx, -50, 6, '#c9cfd9'); pipe(ctx, hx - 9, -52, hx + 9, -52, 8, '#d0463c'); }
        wood(ctx, xl, -11, L, 22, 7, '#cf9d5c', false, 3);
        ctx.fillStyle = 'rgba(90,52,20,0.35)'; ctx.fillRect(xl + 3, -10, 8, 20); ctx.fillRect(xr - 11, -10, 8, 20);
        /* pernuța copilului */
        A.roundRectPath(ctx, xr - 78, -17, 66, 9, 4); ctx.fillStyle = '#d0463c'; ctx.fill(); ctx.strokeStyle = A.ink('#d0463c'); ctx.lineWidth = 1.3; ctx.stroke();
        window.Creatures.draw('elephant', ctx, xl + 96, -11, 172, t, { speed: 0 });
        const up = clamp(-ang / 0.2, -1, 1);
        window.People.draw(ctx, xr - 46, -17, 168, t, { age: 'child', pose: 'sit', flip: true, seed: 3, shirt: '#ee6a58', pants: '#3f5f9a', reachL: [xr - 104, -53], reachR: [xr - 104, -52], gripL: true, gripR: true, lean: 0.06, look: [0.5, -0.15 - 0.2 * up], mouth: ang < -0.02 ? 'open' : 'smile', kneeR: -1.2 - 0.15 * Math.sin(t * 2.2), kneeL: -1.15 + 0.15 * Math.sin(t * 2.2) });
        ctx.restore();
        /* axul balansoarului */
        A.sphere(ctx, px, py, 13, '#8f99aa', { rim: false }); ctx.strokeStyle = '#3a4252'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(px, py, 13, 0, TAU); ctx.stroke(); bolt(ctx, px, py, 5.5);
        /* cele două brațe ale pârghiei, măsurate pe iarbă */
        const ya = 548, dim = (a, b, col, txt, tc) => { ctx.strokeStyle = 'rgba(20,40,20,0.45)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a, ya); ctx.lineTo(b, ya); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(a, ya); ctx.lineTo(b, ya); ctx.moveTo(a, ya - 8); ctx.lineTo(a, ya + 8); ctx.moveTo(b, ya - 8); ctx.lineTo(b, ya + 8); ctx.stroke(); A.text(ctx, txt, (a + b) / 2, ya + 10 + fsz(14) * 0.75, { size: fsz(14), color: tc }); };
        dim(x0, px - 5, '#ffe36a', 'braț scurt', '#ffe08a'); dim(px + 5, x0 + L, '#7dffb0', 'braț lung', '#b0ffcc');
        const msg = Math.abs(tE - tK) < 300 ? 'Echilibru!' : tK > tE ? 'Copilul ridică elefantul!' : 'Elefantul e prea greu…';
        const tall = topD < -60, y1 = tall ? topD + fsz(20) * 1.1 : 72;
        A.label(ctx, msg, 500, y1, { size: fsz(20), color: tK > tE ? '#b0ffcc' : '#fff', bg: A.LABEL_BG });
        const y2 = lines(ctx, 'Elefantul e de 6 ori mai greu decât copilul', 500, y1 + fsz(20) * 1.1 + fsz(15) * 0.6, 960, fsz(15), { color: '#16324f', halo: false });
        lines(ctx, 'Ca să-l ridice, brațul copilului trebuie să fie de peste 6 ori mai lung', 500, y2, 960, fsz(15), { color: '#16324f', halo: false });
      }

      function pulley(dt, t, fsz, topD) {
        const n = ropes, cx = 540, W0 = 120, beamB = 84, wy = n === 1 ? 140 : n === 2 ? 122 : 126;
        if (pull) lift = Math.min(1, lift + dt * 0.25 * (pull ? 1 : 0)); else lift = Math.max(0, lift - dt * 0.6 * (ropes === 1 ? 1 : 0.0));
        strain = A.damp(strain, pull ? 1 : 0, 8, dt);
        const pt = lerp(GY - 128, GY - 268, lift), my = pt - 58, travel = lift * 140;
        /* cadrul: doi stâlpi de lemn și o grindă de oțel */
        A.groundShadow(ctx, cx, GY + 2, 120 - lift * 40, 11, 0.32 - lift * 0.12);
        for (const sx of [320, 800]) { A.groundShadow(ctx, sx + 6, GY + 2, 34, 6, 0.3); wood(ctx, sx - 13, 64, 26, GY - 62, 3, '#b98850', true, sx); }
        ctx.save(); ctx.lineCap = 'round'; for (const [a, b] of [[333, 392], [787, 728]]) { ctx.strokeStyle = A.ink('#b98850'); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(a, 150); ctx.lineTo(b, 88); ctx.stroke(); ctx.strokeStyle = '#b98850'; ctx.lineWidth = 9; ctx.stroke(); } ctx.restore();
        A.metalPlate(ctx, 286, 58, 548, 26, 4, '#6f7c90'); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(288, 61, 544, 3); ctx.fillStyle = 'rgba(20,28,44,0.3)'; ctx.fillRect(288, 78, 544, 4);
        for (const bx of [300, 340, 780, 820]) bolt(ctx, bx, 71, 4);
        /* roțile */
        const r = n === 1 ? 48 : n === 2 ? 30 : 24, a0 = n === 1 ? cx - r : n === 2 ? cx - 22 : cx - 90;
        const ws = []; if (n === 1) ws.push([cx + r, wy, 0]); else for (let i = 0; i < n; i++) ws.push([a0 + r + 2 * r * i, i % 2 ? wy : my, 1 - i % 2]);
        const hx = n === 1 ? cx + 2 * r : a0 + 2 * r * n, hold = 328, h1 = hold + (pull ? Math.sin(t * 5) * 26 : -8), h2 = hold + (pull ? -Math.sin(t * 5) * 26 : 22);
        for (const w of ws) if (!w[2]) hanger(ctx, w[0], beamB, w[1], r);
        if (n > 1) { ctx.fillStyle = '#4b5464'; ctx.beginPath(); ctx.arc(a0, beamB + 3, 5, 0, TAU); ctx.fill(); }
        /* chingile și bara de care atârnă pianul */
        const barY = pt - 26; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#4b3a22'; ctx.lineWidth = 4.5; ctx.beginPath();
        if (n === 1) { ctx.moveTo(cx - 78, pt + 3); ctx.lineTo(cx, barY); ctx.lineTo(cx + 78, pt + 3); } else { ctx.moveTo(cx - 78, pt + 3); ctx.lineTo(cx - 78, barY); ctx.moveTo(cx + 78, pt + 3); ctx.lineTo(cx + 78, barY); }
        ctx.stroke(); ctx.strokeStyle = '#8a6b3c'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore();
        if (n > 1) { for (const w of ws) if (w[2]) hanger(ctx, w[0], barY, w[1], r); pipe(ctx, cx - 92, barY, cx + 86, barY, 8, '#77839a'); }
        /* frânghia */
        rope(ctx, () => {
          ctx.beginPath();
          if (n === 1) { ctx.moveTo(cx, barY - 4); ctx.lineTo(cx, wy); ctx.arc(cx + r, wy, r, PI, 0, false); }
          else { ctx.moveTo(a0, beamB + 3); for (const w of ws) { ctx.lineTo(w[0] - r, w[1]); ctx.arc(w[0], w[1], r, PI, 0, !!w[2]); } }
          ctx.lineTo(hx, GY - 14);
        }, 5, -travel * n);
        if (n === 1) { ctx.fillStyle = '#77839a'; ctx.strokeStyle = '#363d4b'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, barY, 6, 0, TAU); ctx.fill(); ctx.stroke(); }
        ws.forEach((w, i) => wheel(ctx, w[0], w[1], r, (w[2] ? -1 : 1) * travel * (n === 1 ? 1 : i + 1) / r));
        /* colacul de frânghie de pe jos */
        ctx.save(); ctx.strokeStyle = '#6f5326'; ctx.lineWidth = 6.5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(hx - 4, GY - 5 - i * 4, 20 - i * 2, 6, 0, 0, TAU); ctx.stroke(); } ctx.strokeStyle = '#d9b673'; ctx.lineWidth = 4.5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(hx - 4, GY - 5 - i * 4, 20 - i * 2, 6, 0, 0, TAU); ctx.stroke(); } ctx.restore();
        piano(ctx, cx, pt);
        A.label(ctx, 'pian: 120 kg', cx, pt + 96, { size: fsz(15), bg: A.LABEL_BG });
        /* omul care trage: cu cât sunt mai puține fire, cu atât se opintește mai tare */
        const hard = n === 1 ? 1 : n === 2 ? 0.5 : 0.15, sq = strain * hard;
        window.People.draw(ctx, hx + 47 + sq * 6, GY, 186, t, { age: 'adult', turn: 0.8, flip: true, shadow: true, seed: 5, shirt: '#4a7ad0', pants: '#39435c', shoes: '#5a4636', hairStyle: 'side', reachL: [hx, h1], reachR: [hx, h2], gripL: true, gripR: true, lean: 0.04 - sq * 0.2, legL: -0.1 - sq * 0.3, kneeL: -sq * 0.25, legR: 0.12 + sq * 0.42, kneeR: -sq * 0.75, headTilt: -0.12 - sq * 0.1, look: [0.6, -0.5], mouth: pull ? (n === 1 ? 'effort' : n === 2 ? 'neutral' : 'smile') : 'smile' });
        /* afișajul */
        const F = W0 / n, tall = topD < -60;
        if (tall) {
          const f = fsz(17), ph = f * 4.1, y0 = topD + 6; A.panel(ctx, 30, y0, 940, ph, { r: 14 });
          A.text(ctx, 'Fire care țin: ' + n, 54, y0 + f * 0.95, { size: f, align: 'left' }); A.text(ctx, 'Tragi cu: ' + F + ' kg', 946, y0 + f * 0.95, { size: f * 1.1, align: 'right', color: '#b0ffcc' });
          A.meter(ctx, 54, y0 + f * 1.8, 892, f * 0.55, F / W0, F > 60 ? '#ff5a6a' : '#4ade80');
          A.text(ctx, 'Funia trasă: ' + (n * lift * 2).toFixed(1) + ' m', 500, y0 + f * 3.25, { size: f * 0.95 });
        } else {
          A.panel(ctx, 30, 120, 250, 170, { r: 14 });
          A.text(ctx, 'Fire care țin: ' + n, 155, 150, { size: 17 });
          A.text(ctx, 'Tragi cu: ' + F + ' kg', 155, 185, { size: 20, color: '#b0ffcc' });
          A.meter(ctx, 55, 205, 200, 16, F / W0, F > 60 ? '#ff5a6a' : '#4ade80');
          A.text(ctx, 'Funia trasă: ' + (n * lift * 2).toFixed(1) + ' m', 155, 250, { size: 15 });
        }
        A.label(ctx, pull ? (n === 1 ? 'greu!' : n === 2 ? 'merge' : 'ușor!') : 'ține apăsat „Trage de funie”', 500, 566, { size: fsz(18), bg: A.LABEL_BG, color: pull ? (n === 1 ? '#ffb0b8' : '#b0ffcc') : '#fff' });
      }

      return {
        frame: function (dt, t) {
          A.scene(ctx, api.W, api.H, 'day');
          const v = window.Fit(api, 1000, 600), fsz = (px) => Math.max(px, 12 / v.k); ctx.save(); v.apply(ctx);
          const b0 = v.inv(0, 0), b1 = v.inv(api.W, api.H), fh = 2 * (api.H - (api.panel ? api.panel.offsetHeight : 0) - api.cy) - 8, topD = v.inv(0, api.cy - fh / 2)[1];
          land(ctx, b0[0] - 400, b1[0] + 400, b1[1] + 300, t);
          if (mode === 'lever') lever(dt, t, fsz, topD); else pulley(dt, t, fsz, topD);
          ctx.restore();
        }
      };
    }
  });
})();
