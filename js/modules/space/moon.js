/* Modul: Luna — fazele Lunii și eclipsele */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  /* Luna văzută de pe Pământ; e = unghiul față de Soare (0 = lună nouă, 180 = lună plină) */
  function moonFace(ctx, x, y, r, e, o) {
    o = o || {}; e = ((e % 360) + 360) % 360;
    ctx.save();
    const lit = o.lit || '#f3efd9', dark = o.dark || '#1d2236';
    ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    const k = Math.cos(e * Math.PI / 180), wax = e < 180;
    ctx.fillStyle = lit; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !wax); ctx.closePath(); ctx.fill();
    ctx.fillStyle = k > 0 ? dark : lit; ctx.beginPath(); ctx.ellipse(x, y, r * Math.abs(k) + 0.3, r + 0.3, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); A.grainFill(ctx, x - r, y - r, x + r * 0.9, y + r, { dark: 0.2, light: 0.24 });
    /* cratere: gropițe cu buză */
    [[-0.5, -0.42, 0.17], [0.34, -0.55, 0.13], [0.58, 0.42, 0.17], [-0.55, 0.45, 0.13], [0.72, -0.12, 0.09], [-0.08, -0.72, 0.08], [0.02, 0.74, 0.11]].forEach(([a, b, c]) => { ctx.fillStyle = 'rgba(122,112,140,0.42)'; ctx.beginPath(); ctx.arc(x + a * r, y + b * r, c * r, 0, TAU); ctx.fill(); if (r > 14) { ctx.strokeStyle = 'rgba(122,112,140,0.85)'; ctx.lineWidth = Math.max(0.8, r * 0.02); ctx.beginPath(); ctx.arc(x + a * r, y + b * r, c * r, 2.4, 5.2); ctx.stroke(); } });
    /* chipul: doarme la lună nouă, zâmbește când e luminată */
    if (r > 15) A.face(ctx, x, y - r * 0.06, r * 0.26, e < 40 || e > 320 ? 'sleep' : 'smile', '#857a9c', 'rgba(244,138,168,0.55)');
    if (o.tint) { ctx.fillStyle = o.tint; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    ctx.restore(); if (r > 4) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = '#8d93b8'; ctx.lineWidth = Math.max(1, Math.min(3, r * 0.045)); ctx.stroke(); }
  }
  window.MoonFace = moonFace;
  const NAMES = [[0.9, 'Lună nouă', 'nu se vede: partea luminată e întoarsă spre Soare'], [6.5, 'Semilună în creștere', 'o felie subțire, ca o banană'], [8.3, 'Primul pătrar', 'jumătate de Lună'], [14, 'Luna crește', 'aproape plină'], [15.8, 'Lună plină', 'toată fața e luminată'], [21.3, 'Luna scade', 'începe să se micșoreze'], [23.2, 'Ultimul pătrar', 'cealaltă jumătate'], [28.6, 'Semilună în scădere', 'o felie subțire'], [29.6, 'Lună nouă', 'și o luăm de la capăt']];

  defineModule({
    id: 'moon', title: 'Luna: faze și eclipse', sub: 'De ce își schimbă Luna forma',
    start: function (api) {
      let ctx = api.ctx, d3 = false; const G = api.scena('cer'); const cer = (dt, l) => { d3 = G.desen(dt, (c) => { c.pune(l); return { pas: 0, plan: c.plan }; }); return d3 && !G.ok; }; let mode = 'phase', day = 4, play = true, ecl = 'solar', ep = 0, eplay = true;
      const bs = {}, rm = api.row('');
      [['phase', '🌓 Fazele Lunii'], ['ecl', '🌑 Eclipsele']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rp = api.row(''), re = api.row('');
      const ds = api.slider(rp, { label: 'Ziua', min: 0, max: 29.5, step: 0.1, value: day, fmt: (v) => 'ziua ' + Math.round(v) + ' din 29', onInput: (v) => { day = v; play = false; pb.classList.remove('on'); } });
      const pb = api.button(rp, '▶ Luna se mișcă', () => { play = !play; pb.classList.toggle('on', play); }); pb.classList.add('on');
      const eb = {};
      [['solar', '☀️ Eclipsă de Soare'], ['lunar', '🌕 Eclipsă de Lună']].forEach(([k, s]) => { eb[k] = api.button(re, s, () => { ecl = k; ep = 0; for (const q in eb) eb[q].classList.toggle('on', q === k); api.say(TE[k]); }); });
      eb.solar.classList.add('on');
      const TE = {
        solar: '<b>Eclipsa de Soare:</b> Luna trece exact <b>între Soare și Pământ</b> și acoperă Soarele. Pentru câteva minute se face întuneric ziua și se văd stelele! (Nu te uita niciodată direct la Soare.)',
        lunar: '<b>Eclipsa de Lună:</b> Pământul trece exact <b>între Soare și Lună</b>. Umbra Pământului acoperă Luna, iar Luna devine <b>roșiatică</b>, ca o portocală.'
      };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rp.style.display = m === 'phase' ? '' : 'none'; re.style.display = m === 'ecl' ? '' : 'none'; api.say(m === 'phase' ? 'Luna nu are lumina ei: o luminează <b>Soarele</b>, mereu pe jumătate. Luna se învârte în jurul Pământului în <b>aproape o lună (29 de zile)</b>, și noi vedem din partea luminată când mai mult, când mai puțin. Asta sunt <b>fazele Lunii</b>.' : TE[ecl]); api.layout(); }
      const padL = () => api.W >= 700 ? 84 : 8;

      function drawPhase(dt, t) {
        if (play) { day = (day + dt * 1.6) % 29.53; ds.set(day); }
        if (G.nu) { A.scene(ctx, api.W, api.H, 'space'); A.stars(ctx, api.W, api.H, t, { alpha: 0.7 }); }
        const U = api.unit, W = api.freeW, wide = W > 700;
        const ex = wide ? padL() + (W - padL()) * 0.36 : W / 2, h2 = api.H - (api.panel ? api.panel.offsetHeight : 0) - api.cy, ro0 = Math.min(W * 0.33, h2 * 0.4), ey = wide ? api.cy : api.cy - h2 + ro0 * 1.42;
        const ro = wide ? Math.min(U * 0.8, (W - padL()) * 0.24) : ro0, er = ro * 0.24, mr = ro * 0.11;
        const wf = wide ? Math.min(U * 0.55, (W - ex - ro * 1.5) * 0.34) : h2 * 0.2, phi0 = Math.PI + day / 29.53 * TAU;
        const L = [{ t: 'soare', x: -ro * 0.16, y: ey, r: ro * 0.56 }, { t: 'pamant', x: ex, y: ey, r: er, rot: t * 30, sun: [-1, 0, 0.12] },
          { t: 'luna', x: ex + Math.cos(phi0) * ro, y: ey - Math.sin(phi0) * ro, r: mr, sun: [-1, 0, 0.12], ce: 0.03 }, { t: 'luna', x: wide ? W - wf - 50 : W / 2, y: wide ? api.cy - wf * 0.15 : ey + ro * 1.36 + wf + 34, r: wf, e: day / 29.53 * 360 }];
        for (let i = 0; i < 8; i++) { const a = Math.PI + i / 8 * TAU, rr = ro * 1.24; L.push({ t: 'luna', x: ex + Math.cos(a) * rr, y: ey - Math.sin(a) * rr, r: mr * 0.72, e: i * 45, ce: 0.04 }); }
        if (cer(dt, L)) return;
        ctx = d3 ? api.gol : api.ctx;
        /* lumina Soarelui din stânga */
        A.star(ctx, -ro * 0.16, ey, ro * 0.56, t, ['#ffdc5e', '#ffc23d', '#ffab3d', '#ee6f34'], { len: 0.42 }); A.face(ctx, ro * 0.1, ey - ro * 0.06, ro * 0.085, 'smile', '#7a3420', 'rgba(232,85,60,0.5)');
        ctx = api.ctx;
        const ax = ro * 0.66;
        for (let i = 0; i < 7; i++) { const yy = ey + (i - 3) * ro * 0.33, ph = (t * 0.5 + i * 0.13) % 1; A.arrow(ctx, ax, yy, ax + ro * 0.26 * (0.4 + ph * 0.6), yy, { color: '#ffc23d', width: 3.4 }); }
        A.text(ctx, 'lumina Soarelui →', Math.max(70, padL() + 70), ey - ro * 1.25, { size: A.fs(U, 0.034, 11), color: '#ffe08a' });
        ctx.strokeStyle = 'rgba(255,243,214,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.arc(ex, ey, ro, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        if (!d3) window.EarthGlobe(ctx, ex, ey, er, t * 30, [-1, 0], 0, { pole: true });
        /* Luna pe orbită (văzută de sus): jumătatea dinspre Soare e luminată */
        const phi = Math.PI + day / 29.53 * TAU, mx = ex + Math.cos(phi) * ro, my = ey - Math.sin(phi) * ro;
        if (d3) ctx = api.gol;
        ctx.fillStyle = '#1d2236'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
        ctx.fillStyle = '#f3efd9'; ctx.beginPath(); ctx.arc(mx, my, mr, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8d93b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.stroke(); A.face(ctx, mx, my, mr * 0.28, 'smile', '#857a9c'); ctx = api.ctx; ctx.strokeStyle = 'rgba(255,243,214,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([2, 7]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(mx, my); ctx.stroke(); ctx.setLineDash([]);
        A.arrow(ctx, ex + Math.cos(phi + 0.35) * ro * 1.12, ey - Math.sin(phi + 0.35) * ro * 1.12, ex + Math.cos(phi + 0.6) * ro * 1.12, ey - Math.sin(phi + 0.6) * ro * 1.12, { color: 'rgba(255,255,255,0.5)', width: 2, bend: 0.1 });
        /* 8 faze mici pe cerc, ca o hartă */
        if (!d3) for (let i = 0; i < 8; i++) { const d = i * 29.53 / 8, a = Math.PI + d / 29.53 * TAU, rr = ro * 1.24; moonFace(ctx, ex + Math.cos(a) * rr, ey - Math.sin(a) * rr, mr * 0.72, d / 29.53 * 360, { dark: '#2a3048' }); }
        /* cum se vede de pe Pământ */
        const fr = wide ? Math.min(U * 0.55, (W - ex - ro * 1.5) * 0.34) : h2 * 0.2, fx = wide ? W - fr - 50 : W / 2, fy = wide ? api.cy - fr * 0.15 : ey + ro * 1.36 + fr + 34;
        A.glow(ctx, fx, fy, fr * 1.6, '#e8e4ff', 0.18);
        if (!d3) moonFace(ctx, fx, fy, fr, day / 29.53 * 360);
        const nm = NAMES.find((n) => day < n[0]) || NAMES[0];
        A.label(ctx, 'Așa o vezi tu de pe Pământ', fx, fy - fr - 22, { size: A.labelSize(U) });
        A.text(ctx, nm[1], fx, fy + fr + 22, { size: A.fs(U, 0.06, 15), color: '#fff' });
        A.text(ctx, nm[2], fx, fy + fr + 44, { size: A.fs(U, 0.036, 11), color: 'rgba(255,255,255,0.7)' });
      }

      function drawEcl(dt, t) {
        if (eplay) ep = (ep + dt * 0.09) % 1;
        if (G.nu) { A.scene(ctx, api.W, api.H, 'space'); A.stars(ctx, api.W, api.H, t, { alpha: 0.6 }); }
        const U = api.unit, W = api.freeW, wide = W > 700, L = padL();
        const y0 = wide ? api.cy - U * 0.35 : api.cy - U * 0.55;
        /* vedere din lateral (nu e la scară) */
        const sx = L + U * 0.15, sr = U * 0.32;
        const k = Math.sin(ep * Math.PI), pass = (ep - 0.5) * 2;     // trecerea Lunii: -1 … 1
        let ex, mx, my, er = U * 0.13, mr = U * 0.045;
        if (ecl === 'solar') { ex = W - U * 0.35; mx = lerp(sx + sr, ex, 0.55); my = y0 + pass * U * 0.38; }
        else { ex = lerp(sx + sr, W, 0.55); mx = W - U * 0.25; my = y0 + pass * U * 0.38; }
        const align = 1 - clamp(Math.abs(pass) * 2.6, 0, 1);
        const vw = Math.min(W - L - 24, U * 1.5), vh = U * 0.62, vx = L + (W - L - vw) / 2, vy = y0 + U * 0.68, inS = ecl === 'lunar' ? align : 0;
        const lst = [{ t: 'soare', x: sx, y: y0, r: sr * 0.9 }, { t: 'pamant', x: ex, y: y0, r: er, rot: t * 20, sun: [-1, 0, 0.14] }, { t: 'luna', x: mx, y: my, r: mr, sun: [-1, 0, 0.14], ce: 0.03 * (1 - inS), ro: inS * 0.9, um: [0, 0, 9, inS] }];
        if (ecl === 'solar') lst.push({ t: 'ecl', x: vx + vw / 2, y: vy + vh / 2, w: vw, h: vh, p: pass });
        else { const r = vh * 0.24, dd = clamp(1 - Math.abs(pass) * 1.2, 0, 1); lst.push({ t: 'noapte', x: vx + vw / 2, y: vy + vh / 2, w: vw, h: vh }, { t: 'luna', x: vx + vw / 2, y: vy + vh * 0.45, z: r * 1.2, r: r, e: 180, ro: inS, um: [-pass * 3, 0, 1.6, Math.min(1, dd * 2)] }); }
        if (cer(dt, lst)) return;
        if (!d3) {
        A.glow(ctx, sx, y0, sr * 2.2, '#ffb84a', 0.6);
        A.star(ctx, sx, y0, sr * 0.82, t, ['#ffd65a', '#ffb340', '#ffa63d', '#f07a30'], { len: 0.5, face: true });
        }
        /* umbra */
        if (ecl === 'solar') { ctx.fillStyle = 'rgba(0,0,0,' + (0.5 * align) + ')'; ctx.beginPath(); ctx.moveTo(mx, my - mr); ctx.lineTo(ex - er * 0.9, my - mr * 0.25); ctx.lineTo(ex - er * 0.9, my + mr * 0.25); ctx.lineTo(mx, my + mr); ctx.fill(); }
        else { const g = ctx.createLinearGradient(ex, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ex, y0 - er); ctx.lineTo(W, y0 - er * 0.55); ctx.lineTo(W, y0 + er * 0.55); ctx.lineTo(ex, y0 + er); ctx.fill(); }
        for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(255,220,120,0.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx + sr, y0 + (i - 1) * sr * 0.7); ctx.lineTo(W, y0 + (i - 1) * sr * 0.2); ctx.stroke(); }
        if (!d3) window.EarthGlobe(ctx, ex, y0, er, t * 20, [-1, 0], 0, {});
        if (ecl === 'solar' && align > 0.2) { ctx.fillStyle = 'rgba(0,0,0,' + align * 0.8 + ')'; ctx.beginPath(); ctx.ellipse(ex - er * 0.85, my, er * 0.08, er * 0.14, 0, 0, TAU); ctx.fill(); }
        const inSh = ecl === 'lunar' ? align : 0;
        if (!d3) moonFace(ctx, mx, my, mr, 180, { tint: inSh > 0 ? 'rgba(160,40,10,' + inSh * 0.8 + ')' : null });
        A.text(ctx, 'Soarele', sx, y0 + sr + 18, { size: A.fs(U, 0.035, 11) }); A.text(ctx, 'Pământul', ex, y0 + er + 18, { size: A.fs(U, 0.035, 11) }); A.text(ctx, 'Luna', mx, my - mr - 12, { size: A.fs(U, 0.035, 11) });
        A.text(ctx, '(desenul nu e la scară: în realitate sunt mult mai departe)', W / 2 + L / 2, y0 + U * 0.55, { size: A.fs(U, 0.03, 10), color: 'rgba(255,255,255,0.55)' });
        /* ce vezi */
        if (d3) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.strokeRect(vx, vy, vw, vh); ctx = api.gol; } else A.mat(ctx, vx, vy, vw, vh); ctx.save(); ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip();
        if (ecl === 'solar') {
          const cov = clamp(1 - Math.abs(pass) * 1.15, 0, 1), dark = Math.pow(cov, 6);
          const g = ctx.createLinearGradient(0, vy, 0, vy + vh); g.addColorStop(0, A.mix('#4a9be8', '#060a1c', dark)); g.addColorStop(1, A.mix('#bfe3ff', '#1b1f3a', dark)); ctx.fillStyle = g; ctx.fillRect(vx, vy, vw, vh);
          if (dark > 0.5) A.stars(ctx, api.W, api.H, t, { alpha: (dark - 0.5) * 2 });
          const cx = vx + vw / 2, cy = vy + vh * 0.42, r = vh * 0.2;
          if (dark > 0.85) { A.glow(ctx, cx, cy, r * 2.4, '#dfe8ff', 0.9 * (dark - 0.85) / 0.15); }
          A.glow(ctx, cx, cy, r * 2, '#ffe9a0', 0.6 * (1 - dark)); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
          ctx.fillStyle = '#0a0d1a'; ctx.beginPath(); ctx.arc(cx + pass * r * 2.6, cy, r * 1.03, 0, TAU); ctx.fill();
          A.land(ctx, vx, vx + vw, vy + vh * 0.97, vh / 360, 0, { kind: 'sat', shift: 620, skip: 'ridge' }); A.field(ctx, vx, vx + vw, vy + vh * 0.94, vy + vh, vh / 330, 0); if (dark > 0.02) { ctx.fillStyle = 'rgba(8,10,34,' + 0.8 * dark + ')'; ctx.fillRect(vx, vy + vh * 0.42, vw, vh * 0.58); }
        } else {
          ctx.fillStyle = '#070b1f'; ctx.fillRect(vx, vy, vw, vh); A.stars(ctx, api.W, api.H, t, { alpha: 0.8 });
          const cx = vx + vw / 2, cy = vy + vh * 0.45, r = vh * 0.24;
          moonFace(ctx, cx, cy, r, 180, { tint: 'rgba(170,45,10,' + inSh * 0.85 + ')' });
          if (inSh < 0.95) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(10,8,15,' + (0.75 * (1 - inSh)) * clamp(1 - Math.abs(pass) * 1.2, 0, 1) + ')'; ctx.beginPath(); ctx.arc(cx - pass * r * 3, cy, r * 1.6, 0, TAU); ctx.fill(); ctx.restore(); }
          A.land(ctx, vx, vx + vw, vy + vh, vh / 360, 0, { kind: 'sat', shift: 620, pal: 'furtuna', skip: 'ridge' }); ctx.fillStyle = 'rgba(8,10,34,0.5)'; ctx.fillRect(vx, vy + vh * 0.72, vw, vh * 0.28);
        }
        ctx.restore(); ctx = api.ctx;
        A.label(ctx, 'Ce vezi de pe Pământ', vx + vw / 2, vy - 4, { size: A.labelSize(U) });
      }
      setMode('phase');
      return { frame: function (dt, t) { if (mode === 'phase') drawPhase(dt, t); else drawEcl(dt, t); } };
    }
  });
})();
