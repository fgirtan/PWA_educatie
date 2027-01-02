/* Modul: Telefonul mobil */
(function () {
  const A = window.Art;
  const TAU = Math.PI * 2;
  const txt = (ctx, s, x, y, o) => A.text(ctx, s, x, y, Object.assign({ halo: false }, o));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 1 : d });
  const rrect = (ctx, x, y, w, h, r) => A.roundRectPath(ctx, x, y, w, h, r);

  /* smartphone realist, centrat în (0,0); w = lățimea corpului */
  function smartphone(ctx, w, o) {
    o = o || {}; const h = w * 2.05, r = w * 0.17;
    ctx.save();
    A.groundShadow(ctx, w * 0.06, h * 0.52, w * 0.62, w * 0.1, 0.35);
    /* butoane laterale */
    ctx.fillStyle = '#7d8696'; rrect(ctx, w / 2 - 1, -h * 0.22, 3, h * 0.13, 1.5); ctx.fill(); rrect(ctx, -w / 2 - 2, -h * 0.28, 3, h * 0.08, 1.5); ctx.fill(); rrect(ctx, -w / 2 - 2, -h * 0.17, 3, h * 0.08, 1.5); ctx.fill();
    /* ramă de aluminiu */
    rrect(ctx, -w / 2, -h / 2, w, h, r);
    const fg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); fg.addColorStop(0, '#9aa2b0'); fg.addColorStop(0.15, '#e3e7ee'); fg.addColorStop(0.5, '#b4bbc7'); fg.addColorStop(0.85, '#e3e7ee'); fg.addColorStop(1, '#808898'); ctx.fillStyle = fg; ctx.fill();
    /* sticla neagră */
    const b = w * 0.045; rrect(ctx, -w / 2 + b, -h / 2 + b, w - 2 * b, h - 2 * b, r - b); ctx.fillStyle = '#0b0d12'; ctx.fill();
    /* ecranul */
    const m = w * 0.085, sx = -w / 2 + m, sy = -h / 2 + m, sw = w - 2 * m, sh = h - 2 * m;
    ctx.save(); rrect(ctx, sx, sy, sw, sh, r * 0.7); ctx.clip();
    const sg = ctx.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, o.on === false ? '#1a1e28' : '#2d4f86'); sg.addColorStop(1, o.on === false ? '#101318' : '#162a4e'); ctx.fillStyle = sg; ctx.fillRect(sx, sy, sw, sh);
    if (o.on !== false) {
      /* interfața unui apel: avatar, nume, durată, buton roșu */
      const ax = 0, ay = sy + sh * 0.3, ar = sw * 0.2;
      ctx.fillStyle = '#c9d6ec'; ctx.beginPath(); ctx.arc(ax, ay, ar, 0, TAU); ctx.fill();
      ctx.fillStyle = '#7f93b8'; ctx.beginPath(); ctx.arc(ax, ay - ar * 0.22, ar * 0.38, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(ax, ay + ar * 0.62, ar * 0.62, ar * 0.42, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; rrect(ctx, -sw * 0.28, ay + ar * 1.35, sw * 0.56, Math.max(2, sh * 0.035), 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; rrect(ctx, -sw * 0.16, ay + ar * 1.35 + sh * 0.06, sw * 0.32, Math.max(2, sh * 0.025), 2); ctx.fill();
      ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(0, sy + sh * 0.84, sw * 0.13, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.2, sw * 0.035); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, sy + sh * 0.85, sw * 0.06, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }
    /* reflexie simplă pe sticlă */
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sw * 0.75, sy); ctx.lineTo(sx, sy + sh * 0.55); ctx.closePath(); ctx.fill();
    ctx.restore();
    /* camera frontală */
    ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(0, sy + w * 0.07, w * 0.035, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(90,110,160,0.7)'; ctx.beginPath(); ctx.arc(-w * 0.008, sy + w * 0.062, w * 0.011, 0, TAU); ctx.fill();
    ctx.restore();
    return h;
  }

  /* ============================================================
     1) TELEFONUL MOBIL
     ============================================================ */
  defineModule({
    id: 'phone', title: 'Telefonul mobil', sub: 'Cum ajunge vocea ta la prieten și cum simte ecranul degetul',
    start: function (api) {
      const ctx = api.ctx;
      let mode = 'net', px = 0.2, drag = false, lastTower = -1, packets = [], tx = 0, ty = 0, touch = null, touchS = null;
      const bs = {};
      const rm = api.row('');
      [['net', '📡 Rețeaua'], ['screen', '👆 Ecranul tactil']].forEach(([k, t]) => { bs[k] = api.button(rm, t, () => setMode(k)); });
      const info = document.createElement('div'); info.className = 'mod-readout'; rm.appendChild(info);
      const MSG = {
        net: 'Telefonul tău trimite <b>unde radio</b> către cel mai apropiat <b>turn</b>. De acolo, vocea merge prin cabluri (fibră optică) până la turnul prietenului, iar la final iar prin unde radio. <b>Trage telefonul</b> și vezi cum se schimbă semnalul și turnul!',
        screen: 'Ecranul are o plasă fină de electrozi care „simt” electricitatea. Degetul tău conduce electricitate și schimbă câmpul din jur; telefonul calculează unde ești. <b>Atinge și trage degetul</b> pe grilă!'
      };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); api.say(MSG[m], 14000); api.layout(); }
      const towers = () => { const W = api.freeW, y = api.cy - api.unit * 0.25; return [{ x: W * 0.16, y: y }, { x: W * 0.5, y: y - 8 }, { x: W * 0.84, y: y }]; };
      const phonePos = () => ({ x: api.freeW * px, y: api.cy + api.unit * 0.42 });
      const phoneW = () => clamp(api.unit * 0.17, 30, 60);
      const strength = (T, P) => 1 / (1 + Math.pow(Math.hypot(T.x - P.x, (T.y - P.y) * 0.5) / (api.unit * 0.55), 2.2));
      api.pointer({
        down: (x, y) => { if (mode === 'net') { const P = phonePos(); if (Math.hypot(x - P.x, y - P.y) < Math.max(50, phoneW() * 1.2)) drag = true; } else touch = [x, y]; },
        move: (x, y) => { if (mode === 'net' && drag) px = clamp(x / api.freeW, 0.05, 0.93); else if (mode === 'screen' && touch) touch = [x, y]; },
        up: () => { drag = false; touch = null; }
      });

      /* fundal: cer blând, oraș discret în depărtare, câmp (cache pe mărime) */
      function scene() {
        const U = api.unit, gy = api.cy + U * 0.2;
        return A.cached('ph-scene-day-' + Math.round(gy) + '-' + (A.REAL ? (A.obN || 0) + '.' + (A.vgN || 0) : ''), api.W, api.H, (c, w, h) => {
          A.skyFill(c, 'phone', w, gy, h);
          /* dealuri și oraș, desaturate */
          A.land(c, 0, w, gy + 2, U / 300, 0, { skip: 'near' });
          let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
          if (!(A.REAL && A.ob && A.ob(c, 'oras_b', w * 0.5, gy + 4, Math.min(w * 0.62, U * 1.9), 0))) for (let x = w * 0.28; x < w * 0.72;) { const bw = U * (0.05 + rnd() * 0.06), bh = U * (0.08 + rnd() * 0.2); c.fillStyle = ['#c9785a', '#dfc18a', '#6f8f9c', '#a9655a', '#4f6f80'][Math.floor(rnd() * 5)]; c.fillRect(x, gy - bh, bw, bh); c.fillStyle = 'rgba(255,240,200,0.6)'; for (let yy = gy - bh + 5; yy < gy - 6; yy += 7) for (let xx = x + 3; xx < x + bw - 4; xx += 6) c.fillRect(xx, yy, 2.5, 3); x += bw + 2; }
          A.field(c, 0, w, gy, h, U / 300, 0);
        });
      }
      /* turn de telefonie: structură metalică zăbrelită, antene panou */
      function drawTower(T, active, i, gy, t) {
        const top = T.y - 26, H = gy - top, bw = clamp(H * 0.2, 18, 46), tw = bw * 0.22;
        A.groundShadow(ctx, T.x, gy, bw * 0.9, bw * 0.18, 0.35);
        const L = (u) => lerp(T.x - bw / 2, T.x - tw / 2, u), R = (u) => lerp(T.x + bw / 2, T.x + tw / 2, u), Y = (u) => lerp(gy, top + H * 0.12, u);
        const ah = H * 0.17, aw = Math.max(6, bw * 0.22); ctx.save(); ctx.lineCap = 'round';
        if (!(A.REAL && A.ob && A.ob(ctx, 'turn_t', T.x, gy + 3, 0, (H + 10) * 1.04))) {
        /* turn roșu-alb, pe segmente, ca în cărțile cu poze */
        const INK = '#2f2140', n = 5, lw = Math.max(1.6, bw * 0.05); for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n, col = k % 2 ? '#fff3d6' : '#e8553c', b = Math.max(3.4, bw * 0.13);
          const bar = (pts, w, c2) => { ctx.beginPath(); pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w + lw * 1.5; ctx.stroke(); ctx.strokeStyle = c2; ctx.lineWidth = w; ctx.stroke(); };
          bar([[L(u0), Y(u0)], [R(u1), Y(u1)]], b * 0.45, col); bar([[R(u0), Y(u0)], [L(u1), Y(u1)]], b * 0.45, col); bar([[L(u0), Y(u0)], [L(u1), Y(u1)], [R(u1), Y(u1)], [R(u0), Y(u0)]], b, col); }
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(T.x, Y(1)); ctx.lineTo(T.x, top - 4); ctx.stroke();
        [-1, 1, 0].forEach((d) => A.cut(ctx, (c) => rrect(c, T.x + d * aw * 1.35 - aw / 2, top + 2, aw, ah, aw * 0.4), '#fff6e3', { box: [T.x - aw, top, T.x + aw * 2, top + ah], line: INK, lw: lw }));
        A.cut(ctx, (c) => { c.ellipse(T.x + bw * 0.2, top + H * 0.36, aw * 0.8, aw * 1.5, 0.15, 0, TAU); }, '#3f9a94', { box: [T.x, top + H * 0.3, T.x + bw * 0.5, top + H * 0.45], line: INK, lw: lw }); ctx.fillStyle = '#ffc23d'; ctx.beginPath(); ctx.arc(T.x + bw * 0.2, top + H * 0.36, aw * 0.28, 0, TAU); ctx.fill();
        ctx.fillStyle = active ? '#ffc23d' : '#e8553c'; ctx.beginPath(); ctx.arc(T.x, top - 7, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); }
        ctx.restore();
        /* acoperire (celulă) */
        ctx.strokeStyle = 'rgba(40,70,130,' + (active ? 0.35 : 0.14) + ')'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 7]); ctx.beginPath(); ctx.arc(T.x, T.y + 40, api.unit * 0.62, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
        A.label(ctx, 'Turn ' + (i + 1), T.x, top - 48, { size: A.labelSize(api.unit), bg: A.LABEL_BG, color: active ? '#ffe08a' : '#e6ecf5' });
        /* unde radio din antenele turnului activ — arcuri care se extind lin */
        if (active) for (let k = 0; k < 3; k++) { const ph = ((t * 0.5 + k / 3) % 1); ctx.strokeStyle = 'rgba(255,200,70,' + Math.sin(ph * Math.PI) * 0.7 + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(T.x, top + ah * 0.4, 10 + ph * 34, -2.3, -0.85); ctx.stroke(); ctx.beginPath(); ctx.arc(T.x, top + ah * 0.4, 10 + ph * 34, Math.PI + 0.85, Math.PI + 2.3); ctx.stroke(); }
      }
      /* undă radio între două puncte: fronturi de undă (arce) care călătoresc */
      function radioLink(x0, y0, x1, y1, t, col) {
        const d = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.max(3, Math.round(d / 40));
        ctx.save(); ctx.lineCap = 'round';
        for (let k = 0; k < n; k++) {
          const u = ((t * 0.45 + k / n) % 1), x = lerp(x0, x1, u), y = lerp(y0, y1, u), al = Math.sin(u * Math.PI) * 0.8, r = 9 + Math.sin(u * Math.PI) * 9;
          ctx.strokeStyle = A.rgba(col, al); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(x - Math.cos(a) * r, y - Math.sin(a) * r, r, a - 0.8, a + 0.8); ctx.stroke();
        }
        ctx.restore();
      }
      function bars(x, y, n, s) {
        for (let i = 0; i < 4; i++) { const bw = 5 * s, bh = (7 + i * 5) * s, bx = x - 13 * s + i * 7.5 * s; rrect(ctx, bx, y - bh, bw, bh, 1.5 * s); ctx.fillStyle = i < n ? '#2fbf62' : 'rgba(255,255,255,0.35)'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1; ctx.stroke(); }
      }

      function frame(dt, t) {
        const U = api.unit, W = api.freeW;
        if (mode === 'net') {
          const gy = api.cy + U * 0.2;
          ctx.drawImage(scene(), 0, 0, api.W, api.H);
          const T = towers(), P = phonePos(), S = T.map((q) => strength(q, P));
          let best = 0; S.forEach((s, i) => { if (s > S[best]) best = i; });
          const nb = S[best] > 0.55 ? 4 : S[best] > 0.35 ? 3 : S[best] > 0.2 ? 2 : S[best] > 0.1 ? 1 : 0;
          if (best !== lastTower) { if (lastTower >= 0 && nb > 0) api.say('🔄 <b>Predare (handover)!</b> Telefonul s-a conectat automat la <b>Turnul ' + (best + 1) + '</b>, care are semnal mai bun. Nu observi nimic, convorbirea continuă!', 7000); lastTower = best; }
          /* fibra optică îngropată între turnuri */
          const fy = gy + U * 0.07, fT = 2;
          ctx.save(); ctx.lineCap = 'round';
          ctx.strokeStyle = 'rgba(40,30,20,0.35)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(T[0].x, fy); ctx.lineTo(T[2].x, fy); ctx.stroke();
          ctx.strokeStyle = '#26303f'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#4fb3e0'; ctx.lineWidth = 1.6; ctx.stroke();
          T.forEach((q) => { ctx.strokeStyle = '#26303f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(q.x, gy - 2); ctx.lineTo(q.x, fy); ctx.stroke(); });
          ctx.restore();
          A.label(ctx, 'fibră optică (lumină în cablu)', T[1].x, fy + A.labelSize(U) * 1.4, { size: A.labelSize(U), bg: A.LABEL_BG, color: '#eef6e6', weight: 600 });
          T.forEach((q, i) => drawTower(q, i === best && nb > 0, i, gy, t));
          /* prieten (dreapta) și telefonul tău */
          const FR = { x: W * 0.93, y: api.cy + U * 0.42 }, pw = phoneW(), lab = A.labelSize(U);
          /* cei doi prieteni care vorbesc */
          const kid = (x, flip, o) => window.People.draw(ctx, x, FR.y + U * 0.34, U * 0.5, t, Object.assign({ age: 'child', turn: 0.6, flip: flip, shorts: true, mouth: nb > 0 && Math.sin(t * 2.2 + (flip ? 3 : 0)) > 0.1 ? 'open' : 'smile' }, o));
          if (W > 560) { kid(Math.max(U * 0.16, P.x - U * 0.27), false, { shirt: '#e8604f', pants: '#2c3f66', hair: '#4a2530' }); kid(FR.x - U * 0.27, true, { shirt: '#3f9aa0', pants: '#6a3f5c', hair: '#c9742c' }); }
          const ph1 = (() => { ctx.save(); ctx.translate(FR.x, FR.y); const h = smartphone(ctx, pw * 0.9, { on: nb > 0 }); ctx.restore(); return h; })();
          A.label(ctx, 'Prietenul', Math.min(FR.x, W - lab * 3.6), FR.y + ph1 / 2 + lab * 1.2, { size: lab, bg: A.LABEL_BG });
          const tilt = drag ? 0.08 : 0;
          ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(tilt); const ph2 = smartphone(ctx, pw, { on: nb > 0 }); ctx.restore();
          A.label(ctx, 'Tu', P.x, P.y + ph2 / 2 + lab * 1.2, { size: lab, bg: A.LABEL_BG, color: '#ffe08a' });
          /* unde radio + pachete de date */
          const pTop = P.y - ph2 / 2, fTop = FR.y - ph1 / 2;
          if (nb > 0) {
            const at = (q) => [q.x, q.y - 18];
            radioLink(P.x, pTop - 6, at(T[best])[0], at(T[best])[1], t, '#2a6fd6');
            radioLink(at(T[fT])[0], at(T[fT])[1], FR.x, fTop - 6, t, '#2a6fd6');
            if (Math.random() < dt * 5) packets.push({ u: 0 });
            const route = [[P.x, pTop - 6], at(T[best]), [T[best].x, fy], [T[fT].x, fy], at(T[fT]), [FR.x, fTop - 6]];
            const segs = []; let L = 0; for (let i = 1; i < route.length; i++) { const d = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]); segs.push(d); L += d; }
            packets = packets.filter((p) => { p.u += dt * 280 / L; return p.u < 1; });
            ctx.fillStyle = '#3ee07a'; ctx.strokeStyle = '#11663a'; ctx.lineWidth = 1;
            for (const p of packets) { let d = p.u * L, i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; } const k = d / segs[i]; ctx.beginPath(); ctx.arc(lerp(route[i][0], route[i + 1][0], k), lerp(route[i][1], route[i + 1][1], k), 3.6, 0, TAU); ctx.fill(); ctx.stroke(); }
          } else A.label(ctx, 'Fără semnal! Apropie-te de un turn.', W / 2, api.cy + U * 0.1, { size: A.labelSize(U), color: '#ffb0a0', bg: A.LABEL_BG });
          /* bare de semnal */
          ctx.save(); rrect(ctx, P.x - 19, pTop - 40, 38, 30, 8); ctx.fillStyle = 'rgba(20,30,50,0.75)'; ctx.fill(); ctx.restore();
          bars(P.x + 1, pTop - 15, nb, 1);
          info.innerHTML = '<b>Semnal:</b> ' + nb + '/4 · <b>Conectat la:</b> ' + (nb ? 'Turnul ' + (best + 1) : 'nimic') + ' · Undele radio merg cu viteza luminii: 300.000 km/s';
        } else {
          A.scene(ctx, api.W, api.H, 'lab');
          /* ecran capacitiv */
          const cols = 8, rows = 12, gw = Math.min(W - 24, U * 1.5, (U * 2 - 56) / 1.35), gh = gw * rows / cols * 0.9;
          const gx = (W - gw) / 2, gy = api.cy - gh / 2 + 6, cw = gw / cols, ch = gh / rows;
          /* corpul telefonului în jurul ecranului */
          const fr = Math.max(10, gw * 0.06);
          A.softShadow(ctx, () => { rrect(ctx, gx - fr, gy - fr * 1.6, gw + fr * 2, gh + fr * 3.2, fr * 2.2); const fg = ctx.createLinearGradient(gx - fr, 0, gx + gw + fr, 0); fg.addColorStop(0, '#8e96a5'); fg.addColorStop(0.1, '#dfe3ea'); fg.addColorStop(0.5, '#aeb5c2'); fg.addColorStop(0.9, '#dfe3ea'); fg.addColorStop(1, '#7c8494'); ctx.fillStyle = fg; ctx.fill(); }, { blur: 14, dy: 6 });
          rrect(ctx, gx - fr * 0.8, gy - fr * 1.4, gw + fr * 1.6, gh + fr * 2.8, fr * 1.9); ctx.fillStyle = '#0b0d12'; ctx.fill();
          ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(gx + gw / 2, gy - fr * 0.7, fr * 0.22, 0, TAU); ctx.fill();
          rrect(ctx, gx - 2, gy - 2, gw + 4, gh + 4, 8); const sg = ctx.createLinearGradient(0, gy, 0, gy + gh); sg.addColorStop(0, '#1b2a48'); sg.addColorStop(1, '#101a30'); ctx.fillStyle = sg; ctx.fill();
          /* ecranul pornit: o poză cu soare și dealuri și un rând de aplicații, sub plasa de electrozi */
          ctx.save(); rrect(ctx, gx - 2, gy - 2, gw + 4, gh + 4, 8); ctx.clip(); ctx.globalAlpha = 0.92;
          ctx.fillStyle = '#f7a65a'; ctx.fillRect(gx, gy, gw, gh); ctx.fillStyle = '#f5c878'; ctx.fillRect(gx, gy + gh * 0.3, gw, gh); A.star(ctx, gx + gw * 0.7, gy + gh * 0.3, gw * 0.13, t, ['#fff0a8', '#ffd65a', '#ffd65a', '#f5862c'], { len: 0.7, face: true });
          [['#8a5fc0', 0.5, 0.1, 1], ['#2f8f98', 0.6, 0.08, 2.6], ['#4a9a58', 0.72, 0.05, 4.4]].forEach(([col, y, am, ph]) => { ctx.beginPath(); ctx.moveTo(gx, gy + gh); for (let x = 0; x <= gw; x += 6) ctx.lineTo(gx + x, gy + gh * (y - am * Math.sin(x / gw * 4 + ph))); ctx.lineTo(gx + gw, gy + gh); ctx.fillStyle = col; ctx.fill(); A.grainFill(ctx, 0, gy + gh * (y - am), 0, gy + gh, { dark: 0.3, light: 0.2 }); });
          ['#e8553c', '#f2b632', '#2a6fd6', '#fffaf0'].forEach((col, i) => { const q = gw * 0.17, x = gx + gw * (0.07 + i * 0.23), y = gy + gh - q * 1.35, z = q / 2; rrect(ctx, x, y, q, q, q * 0.26); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = i === 3 ? '#e8553c' : '#fffaf0'; ctx.beginPath(); if (i === 0) { ctx.moveTo(x + z * 0.7, y + z * 0.5); ctx.lineTo(x + z * 1.5, y + z); ctx.lineTo(x + z * 0.7, y + z * 1.5); } else if (i === 1) { ctx.ellipse(x + z, y + z * 0.9, z * 0.6, z * 0.45, 0, 0, TAU); ctx.moveTo(x + z * 0.6, y + z * 1.2); ctx.lineTo(x + z * 0.5, y + z * 1.65); ctx.lineTo(x + z, y + z * 1.3); } else if (i === 2) { ctx.arc(x + z, y + z, z * 0.55, 0, TAU); } else { ctx.moveTo(x + z, y + z * 1.55); ctx.bezierCurveTo(x - z * 0.1, y + z * 0.8, x + z * 0.5, y + z * 0.2, x + z, y + z * 0.7); ctx.bezierCurveTo(x + z * 1.5, y + z * 0.2, x + z * 2.1, y + z * 0.8, x + z, y + z * 1.55); } ctx.fill(); });
          ctx.restore();
          /* electrozi transparenți: rânduri și coloane */
          ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = Math.max(2, Math.min(cw, ch) * 0.12);
          for (let c = 0; c < cols; c++) { ctx.beginPath(); ctx.moveTo(gx + (c + 0.5) * cw, gy + 3); ctx.lineTo(gx + (c + 0.5) * cw, gy + gh - 3); ctx.stroke(); }
          for (let r = 0; r < rows; r++) { ctx.beginPath(); ctx.moveTo(gx + 3, gy + (r + 0.5) * ch); ctx.lineTo(gx + gw - 3, gy + (r + 0.5) * ch); ctx.stroke(); }
          let sx = 0, sy = 0, sw = 0;
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            const nx = gx + (c + 0.5) * cw, ny = gy + (r + 0.5) * ch;
            const v = touch ? Math.exp(-(Math.pow(nx - touch[0], 2) + Math.pow(ny - touch[1], 2)) / Math.pow(Math.min(cw, ch) * 1.5, 2)) : 0;
            const rr = Math.min(cw, ch) * 0.26 + v * 6;
            ctx.fillStyle = v > 0.04 ? 'rgba(' + Math.round(60 + 195 * v) + ',' + Math.round(120 + 80 * (1 - v)) + ',' + Math.round(255 - 200 * v) + ',' + (0.45 + 0.55 * v) + ')' : 'rgba(255,255,255,0.5)';
            ctx.beginPath(); ctx.moveTo(nx, ny - rr); ctx.lineTo(nx + rr, ny); ctx.lineTo(nx, ny + rr); ctx.lineTo(nx - rr, ny); ctx.closePath(); ctx.fill();
            sx += nx * v; sy += ny * v; sw += v;
          }
          /* degetul care atinge ecranul */
          if (touch) touchS = touchS ? [A.damp(touchS[0], touch[0], 30, dt), A.damp(touchS[1], touch[1], 30, dt)] : touch.slice(); else touchS = null;
          if (touchS) {
            const fx = touchS[0], fyy = touchS[1], fw = Math.min(cw, ch) * 1.7;
            ctx.save(); ctx.translate(fx, fyy); ctx.rotate(-0.25);
            ctx.globalAlpha = 0.6;
            ctx.beginPath(); ctx.moveTo(-fw / 2, fw * 0.2); ctx.bezierCurveTo(-fw / 2, -fw * 0.75, fw / 2, -fw * 0.75, fw / 2, fw * 0.2); ctx.lineTo(fw * 0.58, fw * 3.2); ctx.lineTo(-fw * 0.58, fw * 3.2); ctx.closePath();
            const sk = ctx.createLinearGradient(-fw / 2, 0, fw / 2, 0); sk.addColorStop(0, '#c98a6c'); sk.addColorStop(0.4, '#f0c0a4'); sk.addColorStop(1, '#b97a5e'); ctx.fillStyle = sk; ctx.fill();
            ctx.strokeStyle = 'rgba(120,70,50,0.6)'; ctx.lineWidth = 1; ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-fw * 0.3, fw * 0.05); ctx.bezierCurveTo(-fw * 0.32, -fw * 0.42, fw * 0.32, -fw * 0.42, fw * 0.3, fw * 0.05); ctx.lineTo(fw * 0.3, fw * 0.55); ctx.quadraticCurveTo(0, fw * 0.65, -fw * 0.3, fw * 0.55); ctx.closePath();
            ctx.fillStyle = '#f6d6c6'; ctx.fill(); ctx.strokeStyle = 'rgba(150,90,70,0.5)'; ctx.stroke();
            ctx.strokeStyle = 'rgba(140,80,60,0.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-fw * 0.35, fw * 1.6); ctx.quadraticCurveTo(0, fw * 1.7, fw * 0.35, fw * 1.6); ctx.stroke();
            ctx.restore();
          }
          if (touch && sw > 0.1) { const cx2 = sx / sw, cy2 = sy / sw; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx2, cy2, 14, 0, TAU); ctx.moveTo(cx2 - 22, cy2); ctx.lineTo(cx2 - 8, cy2); ctx.moveTo(cx2 + 8, cy2); ctx.lineTo(cx2 + 22, cy2); ctx.moveTo(cx2, cy2 - 22); ctx.lineTo(cx2, cy2 - 8); ctx.moveTo(cx2, cy2 + 8); ctx.lineTo(cx2, cy2 + 22); ctx.stroke(); info.innerHTML = 'Telefonul calculează centrul petei: <b>x = ' + fmt((cx2 - gx) / gw * 100, 0) + '%, y = ' + fmt((cy2 - gy) / gh * 100, 0) + '%</b>'; }
          else info.innerHTML = 'Atinge grila: culoarea arată cât de mult s-a schimbat câmpul electric la fiecare electrod.';
        }
      }
      setMode('net');
      return { frame: frame };
    }
  });
})();
