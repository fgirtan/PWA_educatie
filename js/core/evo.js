/* ============================================================
   EVO — motor comun pentru „cronologii” (evoluția avioanelor, a mașinilor…)
   Evo.module({ id, title, sub, intro, hold, items:[{ y, n, lab, t, kmh, ro, draw(c,W,H,k,t,gy,cx) }] })
     • sus: axa cu medalioane (miniatura fiecărei scene) · mijloc: scena mare · lângă/sub: fișa cu explicații
     • butoane ‹ Anterior · ▶ Derulează (se oprește `hold` secunde la fiecare moment) · Următor ›
   Evo.H: unelte de desen comune pentru scene (cer, nori care trec, sol care curge, roți, elice, corp rotunjit…)
   Fără sunet.
   ============================================================ */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const S = (c, a) => Art.shade(c, a);

  /* ---------- unelte de desen ---------- */
  const H = {
    sky(c, W, Hh, top, bot) { const g = c.createLinearGradient(0, 0, 0, Hh * 0.8); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, Hh); },
    /* nori care trec spre stânga (avionul/mașina pare că merge spre dreapta) */
    clouds(c, W, k, t, sp, y0, y1, n, a) { for (let i = 0; i < (n || 5); i++) { const span = W + 160 * k, x = (((i * 197 + 40) * k - t * sp * k * (0.6 + (i % 3) * 0.25)) % span + span) % span - 80 * k, y = y0 + ((i * 53) % 100) / 100 * (y1 - y0); Art.cloud(c, x, y, (12 + (i % 3) * 5) * k, a); } },
    hills(c, W, y, amp, col, seed, off) { c.beginPath(); c.moveTo(0, y + amp * 4); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, y - amp * (0.5 + 0.5 * Art.noise1((x + (off || 0)) / 140 + seed))); c.lineTo(W, y + amp * 4); c.closePath(); c.fillStyle = col; c.fill(); Art.grainFill(c, 0, y - amp, 0, y + amp * 3, { dark: 0.3, light: 0.2 }); },
    ground(c, W, Hh, gy, a, b) { const g = c.createLinearGradient(0, gy, 0, Hh); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, gy, W, Hh - gy); },
    /* fire de iarbă / pietricele care curg spre stânga */
    tufts(c, W, Hh, gy, k, t, sp, col, n) { c.strokeStyle = col; c.lineWidth = Math.max(1, 1.2 * k); c.beginPath(); for (let i = 0; i < (n || 26); i++) { const span = W + 20 * k, x = ((i * 61 * k - t * sp * k) % span + span) % span - 10 * k, y = gy + 6 * k + ((i * 37) % 100) / 100 * (Hh - gy - 10 * k); c.moveTo(x, y); c.lineTo(x - 2.5 * k, y - 6 * k); c.moveTo(x, y); c.lineTo(x + 2.5 * k, y - 6 * k); } c.stroke(); },
    road(c, W, gy, k, t, sp, col, line, verge) { c.fillStyle = verge || '#7a9a68'; c.fillRect(0, gy + 18 * k, W, 400 * k); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, gy + 18 * k, W, 2 * k); c.fillStyle = col || '#4a4e56'; c.fillRect(0, gy - 2 * k, W, 22 * k); c.fillStyle = line || '#e8e0a0'; const L = 22 * k, off = ((t * sp * k) % (L * 2)); for (let x = -off; x < W; x += L * 2) c.fillRect(x, gy + 8 * k, L, 1.8 * k); },
    shadow(c, x, y, rx, ry, a) { c.fillStyle = 'rgba(0,0,0,' + (a || 0.22) + ')'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); },
    /* poligon cu colțuri rotunjite: pts = [[x,y,r?],…] */
    rpoly(c, pts, r) { const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.beginPath(); const m0 = mid(pts[n - 1], pts[0]); c.moveTo(m0[0], m0[1]); for (let i = 0; i < n; i++) { const p = pts[i], q = mid(p, pts[(i + 1) % n]); c.arcTo(p[0], p[1], q[0], q[1], p[2] !== undefined ? p[2] : r); } c.closePath(); },
    /* umplere cu lumină de sus și contur mai închis */
    fill(c, col, y0, y1, edge, lw) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, S(col, 0.22)); g.addColorStop(0.45, col); g.addColorStop(1, S(col, -0.28)); c.fillStyle = g; c.fill(); Art.grainFill(c, 0, y0, 0, y1); if (edge !== false) { c.strokeStyle = edge || S(col, -0.5); c.lineWidth = lw || 1.2; c.lineJoin = 'round'; c.stroke(); } },
    wheel(c, x, y, r, rot, o) { o = o || {}; c.save(); c.translate(x, y);
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = o.tire || '#24242a'; c.fill();
      const rr = r * (o.rim || 0.62); c.beginPath(); c.arc(0, 0, rr, 0, 7); const g = c.createRadialGradient(-rr * 0.3, -rr * 0.3, 0, 0, 0, rr); g.addColorStop(0, S(o.col || '#c8ccd4', 0.25)); g.addColorStop(1, S(o.col || '#c8ccd4', -0.2)); c.fillStyle = g; c.fill();
      if (o.spokes) { c.rotate(rot); c.strokeStyle = o.spokeCol || S(o.col || '#c8ccd4', -0.45); c.lineWidth = Math.max(0.8, r * (o.spokeW || 0.07)); c.beginPath(); for (let i = 0; i < o.spokes; i++) { const a = i / o.spokes * Math.PI * 2; c.moveTo(0, 0); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke(); }
      else { c.rotate(rot); c.fillStyle = S(o.col || '#c8ccd4', -0.35); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * rr * 0.55, Math.sin(a) * rr * 0.55, rr * 0.13, 0, 7); c.fill(); } }
      c.beginPath(); c.arc(0, 0, r * 0.14, 0, 7); c.fillStyle = S(o.col || '#c8ccd4', -0.5); c.fill();
      c.restore(); },
    /* elice văzută din lateral: disc estompat + o pală */
    prop(c, x, y, len, t, sp, col) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(200,200,210,0.22)'; c.beginPath(); c.ellipse(0, 0, len * 0.12, len, 0, 0, 7); c.fill(); const a = Math.sin(t * (sp || 40)); c.fillStyle = col || '#6a4a2a'; c.beginPath(); c.ellipse(0, a * len * 0.5, len * 0.07, len * 0.5 * Math.abs(a) + len * 0.05, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, -a * len * 0.5, len * 0.07, len * 0.5 * Math.abs(a) + len * 0.05, 0, 0, 7); c.fill(); c.fillStyle = '#3a3a3a'; c.beginPath(); c.arc(0, 0, len * 0.1, 0, 7); c.fill(); c.restore(); },
    windows(c, x0, y, n, step, w, h, col) { c.fillStyle = col || '#2a3a5a'; for (let i = 0; i < n; i++) { Art.roundRectPath(c, x0 + i * step, y, w, h, Math.min(w, h) * 0.45); c.fill(); } },
    person(c, x, y, h, t, o) { if (window.People) window.People.draw(c, x, y, h, t, Object.assign({ shadow: true }, o || {})); },
    /* liniile vitezei (în spatele unui vehicul rapid) */
    speedLines(c, x, y, len, k, t, n, col) { c.strokeStyle = col || 'rgba(255,255,255,0.5)'; c.lineWidth = Math.max(1, 1.4 * k); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < (n || 5); i++) { const yy = y + (i - (n || 5) / 2) * 7 * k, ph = ((t * 2.2 + i * 0.37) % 1), l = len * (0.5 + ((i * 7) % 5) / 10); c.moveTo(x - ph * 30 * k, yy); c.lineTo(x - ph * 30 * k - l, yy); } c.stroke(); }
  };

  function wrapLines(ctx, s, maxW) { const words = s.split(' '), out = []; let ln = ''; for (const w of words) { const tt = ln ? ln + ' ' + w : w; if (ctx.measureText(tt).width > maxW && ln) { out.push(ln); ln = w; } else ln = tt; } if (ln) out.push(ln); return out; }
  const yTxt = (y) => y < 0 ? (-y) + ' î.Hr.' : String(y);

  function module(cfg) {
    const I = cfg.items, N = I.length, maxKmh = Math.max(...I.map((q) => q.kmh || 1));
    defineModule({ id: cfg.id, title: cfg.title, sub: cfg.sub, start(api) {
      const ctx = api.ctx, THUMB = /thumb=1/.test(location.search);
      let sel = 0, prev = -1, fade = 1, play = false, hold = 0, L = null, off = null, lastInfo = '';
      const r1 = api.row('');
      /* pe telefon, explicația generală se strânge când pornești prin cronologie */
      const foldNote = () => { const q = document.getElementById('mod-info'); if (q && window.innerHeight > window.innerWidth && q.classList.contains('show')) { q.classList.remove('show'); window.dispatchEvent(new Event('resize')); } };
      api.button(r1, '‹ Anterior', () => { foldNote(); go(sel - 1, true); });
      const bP = api.button(r1, '▶ Derulează', () => { play = !play; hold = 0; if (play && sel === N - 1) go(0); upd(); });
      api.button(r1, 'Următor ›', () => { foldNote(); go(sel + 1, true); });
      const info = document.createElement('div'); info.className = 'mod-readout'; r1.appendChild(info);
      function upd() { bP.innerHTML = play ? '⏸ Pauză' : '▶ Derulează'; }
      function go(i, stop) { i = clamp(i, 0, N - 1); if (stop) { play = false; upd(); } if (i === sel) return; prev = sel; sel = i; fade = 0; hold = 0; }
      api.say(cfg.intro, 15000);
      api.pointer({ down: (px, py) => { if (!L) return; for (let i = 0; i < N; i++) { const mx = L.mx(i); if (Math.hypot(px - mx, py - L.my) < Math.max(L.r + 6, L.step * 0.5)) { go(i, true); return; } } } });

      /* înălțimea fișei: cât cere cel mai lung text (aceeași la toți pașii, ca scena să nu sară) */
      const _nh = {};
      function needH(w) { const fz = clamp(Art.fs(api.unit, 0.042, 13), 13, 22), key = Math.round(w) + '_' + fz; if (_nh[key]) return _nh[key]; let m = 0; ctx.save(); ctx.font = Art.font(fz, 500); for (const q of I) m = Math.max(m, wrapLines(ctx, q.t, w - 36).length * fz * 1.4 + (q.kmh ? fz * 2.3 : 0)); ctx.restore(); return (_nh[key] = Math.ceil(m + 36 + fz * 3.4)); }
      function layout() {
        const ph = 0, halfH = Math.max(api.unit, api.H - ph - api.cy);
        const W = api.freeW, top = api.cy - halfH + 6, bottom = api.cy + halfH - 6;
        const x0 = 14, w = W - x0 - 14;
        const r = clamp((w / N) * 0.36, 10, 24), step = (w - 2 * r) / Math.max(1, N - 1), fy = Art.fs(api.unit, 0.034, 11);
        const showYears = step > fy * (I[0].tag ? 4.4 : 3.2), my = top + r + 4, tlB = my + r + fy * 1.6 + 10;
        const wide = W >= 820, areaH = bottom - tlB, need = needH(w);
        let sc, cd;
        if (wide) {
          const swA = Math.min(w * 0.64, areaH * 1.75), shA = Math.min(areaH, swA * 0.6);           /* fișa în dreapta */
          const shB = Math.min(w * 0.48, areaH - need - 10), swB = Math.min(w, shB / 0.48);               /* fișa dedesubt */
          if (shB > 120 && swB * shB > swA * shA) { sc = { x: x0 + (w - swB) / 2, y: tlB, w: swB, h: shB }; cd = { x: x0, y: tlB + shB + 10, w: w, h: areaH - shB - 10 }; }
          else { sc = { x: x0, y: tlB, w: swA, h: shA }; cd = { x: x0 + swA + 14, y: tlB, w: w - swA - 14, h: Math.max(shA, Math.min(areaH, 380)) }; }
        }
        else { const ch = clamp(need, 110, areaH * 0.46), sh = Math.max(90, Math.min(areaH - ch - 10, w * 0.7)); const sw = Math.min(w, sh * 2.6); sc = { x: x0 + (w - sw) / 2, y: tlB, w: sw, h: sh }; cd = { x: x0, y: tlB + sh + 10, w: w, h: bottom - (tlB + sh + 10) }; }
        L = { W, x0, w, r, step, my, fy, showYears, sc, cd, wide, mx: (i) => x0 + r + step * i };
      }
      function drawScene(c, i, w, h, t) { const k = Math.min(h / 165, w / 380), gy = h * 0.76; c.save(); const z = I[i].cam || cfg.cam || 1; if (z !== 1) { const q = h * (I[i].camY || 0.56); c.translate(w / 2, q); c.scale(z, z); c.translate(-w / 2, -q); } I[i].draw(c, w, h, k, t, gy, w / 2); c.restore(); }
      /* miniatura pentru medalion: scena la t=0, mărită pe vehicul */
      function thumb(i, r, dpr) { const px = Math.round((r + 3) * 2 * dpr); return Art.cached('evo_' + cfg.id + '_' + i, px, px, (c, w) => {
        const R = r * dpr, D = R * 2; c.translate(w / 2, w / 2); c.beginPath(); c.arc(0, 0, R, 0, 7); c.save(); c.clip();
        const z = I[i].zoom || 1, hh = D * 1.05 / z, ww = hh * 380 / 165; c.translate(-ww / 2, -hh * (I[i].thumbY || 0.6)); Art.mute = true; drawScene(c, i, ww, hh, 0); Art.mute = false; c.restore();
      }); }

      /* eticheta aleasă nu iese din margine */
      const marg = (s, x) => { ctx.save(); ctx.font = Art.font(L.fy * 1.12, 800); const q = ctx.measureText(s).width / 2 + 4; ctx.restore(); return clamp(x, q, L.W - q); };
      function frame(dt, t) {
        layout(); const dpr = api.DPR || window.devicePixelRatio || 1;
        Art.scene(ctx, api.W, api.H, 'lab');
        if (THUMB) { const ti = cfg.thumb || 0; drawScene(ctx, ti, api.W, api.H, 2); return; }
        if (play) { hold += dt; if (hold >= (cfg.hold || 7)) { if (sel < N - 1) go(sel + 1); else { play = false; upd(); } } }
        fade = Math.min(1, fade + dt / 0.55);
        /* axa */
        const LT = Art.world().light, AX = LT ? '#1d332d' : '#f6f3e6', AC = LT ? '#c5322d' : Art.world().accent;
        ctx.strokeStyle = Art.rgba(AX, 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L.mx(0), L.my); ctx.lineTo(L.mx(N - 1), L.my); ctx.stroke();
        ctx.strokeStyle = AC; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L.mx(0), L.my); ctx.lineTo(L.mx(sel), L.my); ctx.stroke();
        for (let i = 0; i < N; i++) { const x = L.mx(i), on = i === sel, r = on ? L.r * 1.12 : L.r * 0.92;
          ctx.save(); ctx.globalAlpha = on ? 1 : 0.85; ctx.drawImage(thumb(i, L.r, dpr), x - r - 3, L.my - r - 3, (r + 3) * 2, (r + 3) * 2); ctx.restore();
          ctx.beginPath(); ctx.arc(x, L.my, r, 0, 7); ctx.lineWidth = on ? 3 : 1.4; ctx.strokeStyle = on ? AC : Art.rgba(AX, 0.85); ctx.stroke();
          if (I[i].ro) { const fx = x + r * 0.55, fy2 = L.my - r * 0.95, fw = Math.max(9, r * 0.7), fh = fw * 0.62; [['#2a4aa8', 0], ['#f4d03a', 1], ['#c8302a', 2]].forEach(([col, j]) => { ctx.fillStyle = col; ctx.fillRect(fx + j * fw / 3, fy2, fw / 3 + 0.5, fh); }); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.8; ctx.strokeRect(fx, fy2, fw, fh); }
          if (L.showYears || on) Art.text(ctx, I[i].tag || yTxt(I[i].y), on ? marg(I[i].tag || yTxt(I[i].y), x) : x, L.my + L.r + L.fy * 0.95, { size: L.fy * (on ? 1.12 : 1), weight: on ? 800 : 600, raw: true, halo: false, color: on ? AC : AX }); }
        /* scena mare, cu trecere lină */
        const sc = L.sc, rr = 1;
        Art.mat(ctx, sc.x, sc.y, sc.w, sc.h);
        ctx.save(); Art.roundRectPath(ctx, sc.x, sc.y, sc.w, sc.h, rr); ctx.clip(); ctx.translate(sc.x, sc.y);
        if (fade < 1 && prev >= 0) {
          drawScene(ctx, prev, sc.w, sc.h, t);
          const pw = Math.round(sc.w * dpr), phh = Math.round(sc.h * dpr);
          if (!off || off.width !== pw || off.height !== phh) { off = document.createElement('canvas'); off.width = pw; off.height = phh; }
          const oc = off.getContext('2d'); oc.setTransform(dpr, 0, 0, dpr, 0, 0); oc.clearRect(0, 0, sc.w, sc.h); drawScene(oc, sel, sc.w, sc.h, t);
          ctx.globalAlpha = Art.ease.inOut(fade); ctx.drawImage(off, 0, 0, sc.w, sc.h); ctx.globalAlpha = 1;
        } else drawScene(ctx, sel, sc.w, sc.h, t);
        ctx.restore();
        const it = I[sel], ls = Art.labelSize(api.unit);
        Art.label(ctx, (it.tag ? '' : yTxt(it.y) + ' · ') + (it.lab || it.n), sc.x + 10, sc.y + 10 + ls * 0.9, { size: ls, align: 'left', bg: Art.LABEL_BG, border: false });
        /* fișa cu explicații */
        const cd = L.cd, pad = 18, fz = clamp(Art.fs(api.unit, 0.042, 13), 13, 22);
        if (cd.h > 40) {
          const I2 = Art.card(ctx, cd.x, cd.y, cd.w, cd.h);
          let yy = cd.y + pad + fz * 0.7;
          Art.text(ctx, it.n, cd.x + pad, yy, { size: fz * 1.25, align: 'left', halo: false, weight: 800, raw: true, color: I2.title }); yy += fz * 1.45;
          let chips = it.chip || yTxt(it.y); if (it.ro) chips += '  ·  ' + (it.roTxt || 'inventator român');
          Art.text(ctx, chips, cd.x + pad, yy, { size: fz * 0.88, align: 'left', halo: false, weight: 700, raw: true, color: it.ro ? I2.title : I2.dim }); yy += fz * 1.2;
          /* bara vitezei: compară cât de repede mergeau */
          const kmhH = it.kmh ? fz * 2.3 : 0, lh = fz * 1.4;
          ctx.save(); ctx.font = Art.font(fz, 500); const lines = wrapLines(ctx, it.t, cd.w - pad * 2); ctx.restore();
          const maxL = Math.max(1, Math.floor((cd.y + cd.h - pad - kmhH - yy) / lh));
          lines.slice(0, maxL).forEach((l2, i) => { const last = i === maxL - 1 && lines.length > maxL; Art.text(ctx, last ? l2.replace(/\s*\S*$/, '…') : l2, cd.x + pad, yy + lh * (i + 0.5), { size: fz, align: 'left', halo: false, weight: 500, raw: true, color: I2.text }); });
          if (it.kmh) { const by = cd.y + cd.h - pad - fz * 0.7, bw = cd.w - pad * 2, f = Math.log10(it.kmh + 1) / Math.log10(maxKmh + 1);
            Art.text(ctx, 'Viteza: ' + (it.kmh >= 1000 ? it.kmh.toLocaleString('ro-RO') : it.kmh) + ' km/h', cd.x + pad, by - fz * 1.05, { size: fz * 0.85, align: 'left', halo: false, weight: 700, raw: true, color: I2.dim });
            Art.roundRectPath(ctx, cd.x + pad, by - 4, bw, 8, 4); ctx.fillStyle = Art.rgba(I2.text, 0.14); ctx.fill();
            Art.roundRectPath(ctx, cd.x + pad, by - 4, Math.max(8, bw * f), 8, 4); ctx.fillStyle = I2.acc; ctx.fill(); }
        }
        const s2 = '<b>' + (it.chip || yTxt(it.y)) + '</b> · ' + it.n + ' (' + (sel + 1) + ' din ' + N + ')';
        if (s2 !== lastInfo) { info.innerHTML = s2; lastInfo = s2; }
      }
      return { frame };
    } });
  }
  window.Evo = { module, H };
})();
