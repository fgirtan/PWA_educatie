/* Modul: Vulcani — stratovulcan ilustrat în secțiune: straturi, cameră magmatică, erupție cu lavă, cenușă și bombe */
(function () {
  const A = window.Art;
  const TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const N1 = A.noise1, N2 = A.noise2;

  const INK = '#2f2140';
  /* fum tăiat din hârtie: trei rotocoale suprapuse, pre-desenate o singură dată */
  function puff(dark) {
    return A.cached(dark ? 'vo-puff-d2' : 'vo-puff2', 128, 128, (c, w) => {
      const h = w / 2, col = dark ? ['#4a4058', '#5d5270', '#77698a'] : ['#8f86a0', '#b6adc0', '#ddd5dc'];
      A.smoke(c, h - 16, h + 12, 32, col[0], 0.4); A.smoke(c, h + 18, h + 8, 30, col[1], 1.1); A.smoke(c, h - 2, h - 12, 34, col[2], 0.2);
    });
  }
  /* magma: fâșii ondulate de hârtie (se repetă pe verticală, ca să poată curge) */
  function magmaTex() {
    return A.cached('vo-magma2', 256, 192, (c, w, h) => {
      c.fillStyle = '#e8553c'; c.fillRect(0, 0, w, h); const cols = ['#f08a2e', '#ffc23d', '#f08a2e', '#d8402c'];
      for (let i = 0; i < 4; i++) { const y = (i + 0.5) * h / 4; for (const o of [-h, 0, h]) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + o + Math.sin(x / w * TAU * 2 + i * 1.7) * 9); for (let x = w; x >= 0; x -= 8) c.lineTo(x, y + o + 15 + Math.sin(x / w * TAU * 2 + i * 1.7 + 0.8) * 11); c.closePath(); c.fillStyle = cols[i]; c.fill(); } }
    });
  }

  /* ============================================================
     3) VULCANI
     ============================================================ */
  defineModule({
    id: 'volcano', title: 'Vulcani', sub: 'Cum se pregătește și cum explodează un vulcan',
    start: function (api) {
      const ctx = api.ctx;
      let visc = 0.6, gas = 0.6, press = 0, erupt = 0, parts = [], ash = [], lava = [], bombs = [], shake = 0, flow = 0, ptime = 0, dark = 0, needle = 0, mag = 1, peak = 1, cond = 0;
      const r1 = api.row('Tipul magmei');
      const sV = api.slider(r1, { label: 'Vâscozitate', min: 0, max: 1, step: 0.01, value: visc, fmt: (v) => v < 0.35 ? 'fluidă' : v < 0.7 ? 'medie' : 'groasă', onInput: (v) => { visc = v; typeSay(); } });
      const sG = api.slider(r1, { label: 'Gaze în magmă', min: 0, max: 1, step: 0.01, value: gas, fmt: (v) => v < 0.35 ? 'puține' : v < 0.7 ? 'medii' : 'multe', onInput: (v) => { gas = v; typeSay(); } });
      const r2 = api.row('');
      const bE = api.button(r2, '🔥 Pornește erupția', () => { if (!erupt) { press = Math.max(press, 0.02); ptime = 1; } api.say('Magma se adună în cameră. Presiunea crește…', 5000); });
      api.button(r2, '🌊 Hawaii', () => preset(0.1, 0.15, 'Hawaii (Kilauea): lavă fluidă care curge în râuri — erupție „blândă”, efuzivă.'));
      api.button(r2, '🏔️ Vezuviu', () => preset(0.75, 0.8, 'Vezuviu (79 d.Hr.): magmă groasă și plină de gaze — explozie cu nor de cenușă care a îngropat Pompeii.'));
      api.button(r2, '💥 Krakatoa', () => preset(0.95, 1, 'Krakatoa (1883): una din cele mai puternice explozii din istorie; s-a auzit la 4.800 km distanță.'));
      const sl = api.slider(r2, { label: 'Presiunea din cameră', min: 0, max: 1, step: 0.01, value: 0, fmt: (v) => Math.round(v * 100) + '%', onInput: (v) => { press = v; ptime = 0; } });
      function preset(v, g, txt) { visc = v; gas = g; sV.set(v); sG.set(g); api.say(txt, 9000); }
      function explosive() { return visc * 0.5 + gas * 0.5; }
      function typeSay() { api.say(explosive() > 0.55 ? '<b>Magmă groasă + gaze</b> = gazele nu pot scăpa și se adună ca într-o sticlă de suc scuturată… la erupție — <b>explozie</b>!' : '<b>Magmă fluidă</b>: gazele scapă ușor, deci lava curge liniștit pe pantă — erupție <b>efuzivă</b>.', 6000); }
      api.say('Alege tipul de magmă și apasă <b>Pornește erupția</b>. Vezi cum crește presiunea în camera magmatică!', 8000);

      /* fundalul static: cer, dealuri îndepărtate, sol în secțiune cu straturi de rocă */
      function scene(W, H, gy, U) {
        return A.cached('vo-scene-' + Math.round(gy) + '-' + Math.round(U), W, H, (c, w, h) => {
          A.skyFill(c, 'volcano', w, gy, gy + 2); A.land(c, 0, w, gy + 4, U / 400, 0, { kind: 'wild', pal: 'vulcan', shift: 420 });
          /* straturi de rocă sub sol */
          const lay = ['#6b5a45', '#7d6a52', '#5e4f42', '#8a765c', '#54463c', '#6a5848', '#4a3e36', '#5a4a40'];
          let y = gy; const bh = (h - gy) / lay.length;
          for (let i = 0; i < lay.length; i++) {
            const y0 = y, y1 = gy + bh * (i + 1) + (i === lay.length - 1 ? 50 : 0);
            c.fillStyle = lay[i]; c.beginPath(); c.moveTo(0, y0);
            for (let x = 0; x <= w; x += 10) c.lineTo(x, (i ? y0 + N1(x / U * 2 + i * 3) * bh * 0.12 : y0));
            for (let x = w; x >= 0; x -= 10) c.lineTo(x, y1 + N1(x / U * 2 + (i + 1) * 3) * bh * 0.12);
            c.closePath(); c.fill(); y = y1;
          }
          /* granule de rocă */
          let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
          for (let i = 0; i < w * (h - gy) / 220; i++) { const x = rnd() * w, yy = gy + 6 + rnd() * (h - gy); c.fillStyle = rnd() < 0.5 ? 'rgba(255,240,220,0.12)' : 'rgba(0,0,0,0.14)'; c.beginPath(); c.ellipse(x, yy, 1 + rnd() * 3, 0.7 + rnd() * 1.5, rnd() * 3, 0, TAU); c.fill(); }
          /* sol cu iarbă */
          c.fillStyle = '#5f7a40'; c.fillRect(0, gy - 2, w, 6); c.fillStyle = '#3f5530'; c.fillRect(0, gy + 4, w, 3);
        });
      }

      /* tremur natural: unde netede cu frecvențe diferite (nu zgomot aleator la fiecare cadru) */
      const nz = (t, k, ph) => 0.5 * Math.sin(t * 6.7 * k + ph) + 0.3 * Math.sin(t * 11.9 * k + ph * 2.3 + 1.7) + 0.2 * Math.sin(t * 19.3 * k + ph * 0.6 + 0.4);
      const G = api.scena('erupe');
      /* filmele randate: secțiunea (magma urcă), erupția văzută de afară și râul de lavă; „Model 3D” = vulcanul pe care îl rotești */
      const FL = {}; for (const n of ['trezire', 'sectiune', 'eruptie', 'lava']) FL[n] = A.film(n); api.onCleanup(() => { for (const n in FL) FL[n].stop(); });
      let vedere = 'auto', dinCer = 0, tEr = 0, scanteie = 0; const amest = { trezire: 0, sectiune: 1, eruptie: 0, lava: 0 }, bv = {};
      const r0 = api.row('Cum privești');
      [['auto', '🎬 Urmărește erupția'], ['sectiune', '🔍 Înăuntrul vulcanului'], ['afara', '🏔️ De afară'], ['model', '🧊 Model 3D']].forEach(([k, n]) => { bv[k] = api.button(r0, n, () => { vedere = k; for (const q in bv) bv[q].classList.toggle('on', q === k); }); });
      bv.auto.classList.add('on');
      /* întoarce true dacă filmul s-a ocupat de imagine */
      function film(dt, t, U, ex) {
        if (vedere === 'model' || FL.sectiune.nu) return false; if (!FL.sectiune.gata) { ctx.fillStyle = '#131b2c'; ctx.fillRect(-9999, -9999, 29999, 29999); A.text(ctx, 'Se încarcă…', api.cx, api.cy, { size: 22 }); return true; }
        tEr = erupt ? tEr + dt : 0; const groasa = ex > 0.55, calda = flow > 0.15 && !erupt;
        let tinta = 'sectiune'; if (vedere === 'afara') tinta = erupt ? (!groasa && tEr > 7 ? 'lava' : 'eruptie') : calda ? 'lava' : 'trezire';
        else if (vedere === 'auto' && erupt && tEr > 1.4) tinta = !groasa && tEr > 9 ? 'lava' : 'eruptie'; else if (vedere === 'auto' && calda) tinta = 'lava';
        if (!FL[tinta].gata) tinta = 'sectiune';
        for (const k in amest) { const v = k === tinta ? 1 : 0; amest[k] += clamp(v - amest[k], -dt / 0.9, dt / 0.9); }
        const W = api.freeW, Hh = Math.max(api.freeH, api.H), sk = erupt ? (groasa ? 5 : 1.5) * (0.35 + shake) + press * 2 : ptime ? press * 3.5 : 0, qx = nz(t, 1.2, 0.9) * sk, qy = nz(t, 1.5, 3.1) * sk * 0.7;
        const putere = erupt ? (groasa ? 1.35 : 0.8) : 0.5 + press * 1.2, P = {};
        for (const k of ['sectiune', 'trezire', 'eruptie', 'lava']) { if (amest[k] < 0.01) continue;
          const port = W < Hh, o = { sectiune: { fx: 0.665, fy: 0.5, tot: !port, zoom: port ? 1 : 1.05, viteza: putere }, trezire: { fx: 0.6, fy: 0.5, zoom: 1.05, viteza: 0.5 + press }, eruptie: { fx: 0.52, fy: 0.42, zoom: groasa ? 1.16 : 1.3, viteza: groasa ? 1.25 : 0.7 }, lava: { fx: 0.58, fy: 0.55, zoom: 1.06, viteza: 0.55 + (1 - visc) * 0.6 } }[k];
          o.a = amest[k] * amest[k] * (3 - 2 * amest[k]); if (k === tinta && Object.keys(amest).every((q) => q === k || amest[q] < 0.01)) o.a = 1; P[k] = FL[k].desen(ctx, qx - 8, qy - 8, W + 16, Hh + 16, o); }
        const S3 = P.sectiune;
        /* presiunea: magma se încinge, lumina pulsează în cameră, în coș și deasupra craterului; camera golită se răcește */
        if (S3 && amest.sectiune > 0.02) {
          const [x, y, w, h] = S3, px = (u) => x + u * w, py = (v) => y + v * h, k = amest.sectiune, puls = 0.85 + 0.15 * Math.sin(t * (2 + press * 7));
          if (mag < 0.97) { const g = ctx.createRadialGradient(px(0.666), py(0.77), 0, px(0.666), py(0.77), w * 0.13); g.addColorStop(0, 'rgba(18,8,6,' + 0.8 * (1 - mag) * k + ')'); g.addColorStop(1, 'rgba(18,8,6,0)'); ctx.fillStyle = g; ctx.fillRect(px(0.5), py(0.6), w * 0.33, h * 0.36); }
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const luci = (u, v, r, a) => { const g = ctx.createRadialGradient(px(u), py(v), 0, px(u), py(v), r * w); g.addColorStop(0, 'rgba(255,170,60,' + a * k + ')'); g.addColorStop(0.35, 'rgba(255,90,20,' + a * 0.45 * k + ')'); g.addColorStop(1, 'rgba(255,60,10,0)'); ctx.fillStyle = g; ctx.fillRect(px(u) - r * w, py(v) - r * w, 2 * r * w, 2 * r * w); };
          luci(0.666, 0.77, 0.17, (0.08 + 0.62 * press) * puls); if (cond > 0.1) { const v = lerp(0.62, 0.12, cond); luci(0.667, v, 0.045 + 0.03 * press, 0.35 + 0.5 * press); }
          if (erupt || press > 0.55) luci(0.667, 0.08, 0.12, erupt ? 0.9 * puls : (press - 0.5) * 1.1);
          /* gazele: bule care urcă prin coș, mai multe când e mult gaz */
          const nb = Math.round(3 + gas * 16); for (let i = 0; i < nb; i++) { const u = (t * (0.10 + 0.16 * gas + 0.5 * (erupt ? 1 : press)) + i * 0.381) % 1, v = lerp(0.80, 0.13, u); if (v < lerp(0.66, 0.10, Math.max(cond, 0.35))) continue; const bx = px(0.667 + Math.sin(i * 7.3 + t * 2) * 0.0035), r = w * (0.0011 + 0.0016 * ((i * 0.37) % 1)) * (1 + u); ctx.fillStyle = 'rgba(255,236,180,' + 0.75 * k + ')'; ctx.beginPath(); ctx.arc(bx, py(v), r, 0, TAU); ctx.fill(); }
          ctx.restore();
          if (erupt) { /* ce iese din crater în secțiune: jet de lavă și nor de cenușă */
            scanteie += dt; const s = w / 1920, n = groasa ? 7 : 4; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * (groasa ? 1.0 : 0.5), v = (groasa ? 620 : 330) * (0.5 + Math.random()) * s; jet.push({ x: px(0.667), y: py(0.11), vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, s: s, m: Math.random() }); }
          }
        } else if (jet.length) jet.length = 0;
        for (let i = jet.length - 1; i >= 0; i--) { const p = jet[i]; p.vy += 620 * p.s * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt * 0.6; if (p.l <= 0) { jet.splice(i, 1); continue; } }
        if (jet.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = amest.sectiune; ctx.lineCap = 'round'; for (const p of jet) { const r = (1.2 + p.m * 3.2) * p.s * 2, c = p.l > 0.7 ? '255,225,150' : p.l > 0.4 ? '255,140,40' : '200,50,15'; ctx.strokeStyle = 'rgba(' + c + ',' + Math.min(1, p.l * 1.6) + ')'; ctx.lineWidth = r; ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.028, p.y - p.vy * 0.028); ctx.lineTo(p.x, p.y); ctx.stroke(); } ctx.restore(); }
        /* explozia văzută de afară: cenușa întunecă cerul */
        if (P.eruptie && groasa) { const g = ctx.createLinearGradient(0, 0, 0, Hh * 0.7); g.addColorStop(0, 'rgba(22,20,24,' + 0.55 * dark * amest.eruptie + ')'); g.addColorStop(1, 'rgba(22,20,24,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh); }
        const fs = A.labelSize(U), lb = (tx, f, u, v, lx, ly, k) => { if (!f || k < 0.5) return; const x = f[0] + u * f[2], y = f[1] + v * f[3]; if (x < 0 || x > W || y < 0) return; ctx.save(); ctx.globalAlpha = (k - 0.5) * 2; A.label(ctx, tx, clamp(x + lx * U, 60, W - tx.length * fs * 0.62 - 10), clamp(y + ly * U, fs * 1.4, Hh - fs * 1.4), { size: fs, bg: A.LABEL_BG, align: 'left', tx: x, ty: y }); ctx.restore(); };
        lb('cameră magmatică', S3, 0.71, 0.80, 0.28, -0.12, amest.sectiune); lb('coș', S3, 0.668, 0.42, 0.3, -0.05, amest.sectiune); lb('crater', S3, 0.66, 0.115, -0.5, 0.06, amest.sectiune); lb('straturi vechi de lavă și cenușă', S3, 0.56, 0.36, -0.95, -0.2, W > Hh ? amest.sectiune : 0);
        lb('crater', P.trezire, 0.60, 0.44, 0.3, -0.12, amest.trezire); lb('râu de lavă', P.eruptie, 0.59, 0.56, 0.3, 0.05, amest.eruptie); lb(groasa ? 'cenușă și gaze' : 'fântână de lavă', P.eruptie, groasa ? 0.42 : 0.47, groasa ? 0.12 : 0.34, 0.36, 0.0, amest.eruptie); lb('coajă întărită', P.lava, 0.60, 0.40, -0.4, -0.3, amest.lava); lb('lavă topită', P.lava, 0.74, 0.70, 0.25, 0.14, amest.lava);
        manometru(U); return true;
      }
      const jet = [];
      const $gl = (on) => { const g = document.getElementById('mod-gl'); if (g && g.style.visibility !== (on ? '' : 'hidden')) g.style.visibility = on ? '' : 'hidden'; }; api.onCleanup(() => $gl(true));
      function manometru(U) {
        /* manometru */
        const mr = Math.max(30, U * 0.11), mx = mr + 18, my = api.cy - U * 0.3;
        ctx.fillStyle = '#e8553c'; ctx.beginPath(); ctx.arc(mx, my, mr * 1.1, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke(); ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(mx, my, mr * 0.94, 0, TAU); ctx.fill(); ctx.lineWidth = 1.8; ctx.stroke();
        const a0 = Math.PI * 0.8, span = Math.PI * 1.4;
        for (const [f0, f1, col] of [[0, 0.55, '#3f9a94'], [0.55, 0.8, '#ffc23d'], [0.8, 1, '#e8553c']]) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, mr * 0.12); ctx.beginPath(); ctx.arc(mx, my, mr * 0.78, a0 + span * f0, a0 + span * f1); ctx.stroke(); }
        const ang = a0 + clamp(needle, 0, 1) * span; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(ang) * mr * 0.7, my + Math.sin(ang) * mr * 0.7); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(mx, my, 4, 0, TAU); ctx.fill();
        A.text(ctx, 'presiune', mx, my + mr + A.labelSize(U), { size: A.labelSize(U) });
      }
      function frame(dt, t) {
        const W = api.W, H = api.H, cx = api.cx, U = api.unit, gy = api.cy + U * 0.35, ex = explosive();
        if (ptime && !erupt) { press += dt * (0.12 + 0.1 * gas); sl.set(Math.min(1, press)); }
        const thr = 0.6 + 0.4 * visc;
        const vh = U * 0.8, vw = U * 1.15, craterW = 16 + 10 * (1 - visc), topY = gy - vh;
        if (press >= thr && !erupt) { erupt = 1; peak = Math.max(0.1, press); ptime = 0; shake = 1; api.say(ex > 0.55 ? '💥 <b>EXPLOZIE!</b> Cenușă, bombe vulcanice și nori fierbinți.' : '🌋 <b>Erupție!</b> Lava iese și curge pe pantă.', 7000); }
        if (erupt) {
          press = Math.max(0, press - dt * (ex > 0.55 ? 0.22 : 0.07)); sl.set(press);
          mag = Math.min(mag, 0.1 + 0.9 * clamp(press / peak, 0, 1));   /* camera se golește pe măsură ce magma iese */
          const n = ex > 0.55 ? 5 : 3;
          for (let i = 0; i < n; i++) {
            const a = -Math.PI / 2 + (Math.random() - 0.5) * (ex > 0.55 ? 0.8 : 0.35), sp = (ex > 0.55 ? 380 : 190) * (0.5 + Math.random()) * U / 300;
            parts.push({ x: cx + (Math.random() - 0.5) * craterW, y: topY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1 });
          }
          if (ex > 0.55) {
            if (Math.random() < dt * 30) ash.push({ x: cx + (Math.random() - 0.5) * craterW, y: topY, vx: (Math.random() - 0.5) * 30, vy: -(90 + Math.random() * 120) * U / 300, r: U * (0.07 + Math.random() * 0.05), life: 1, rot: Math.random() * TAU, dk: Math.random() < 0.5 });
            if (Math.random() < dt * 2.2) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.3, sp = (260 + Math.random() * 200) * U / 300; bombs.push({ x: cx, y: topY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: U * (0.012 + Math.random() * 0.012), trail: [], rot: 0 }); }
          }
          if (ex <= 0.55) flow = Math.min(1, flow + dt * 0.2);
          if (ex > 0.55 && Math.random() < dt * 5) lava.push({ x: cx, side: Math.random() < 0.5 ? -1 : 1, p: 0, s: Math.random() });
          if (press < 0.04) { erupt = 0; api.say('Erupția s-a oprit. Camera magmatică s-a golit și se va umple din nou în timp.', 7000); }
        } else { flow = Math.max(0, flow - dt * 0.02); mag = Math.min(1, mag + dt * (ptime ? 0.3 : 0.04)); }   /* magma nouă urcă din adânc și reumple camera */
        cond = A.damp(cond, erupt ? 1 : clamp(press / thr, 0, 1) * 0.92, 3, dt);
        shake = Math.max(0, shake - dt * 0.9);
        dark = A.damp(dark, erupt && ex > 0.55 ? 1 : Math.min(0.6, ash.length / 80), 0.8, dt);
        needle = A.damp(needle, press, 6, dt);
        if (film(dt, t, U, ex)) { parts.length = ash.length = bombs.length = lava.length = 0; $gl(false); return; } $gl(true);
        if (G.desen(dt, (c) => { c.stare({ visc: visc, gas: gas, press: press, er: erupt, wait: ptime }); return { pas: 0, v: [0.74, 0.13, 19.5, 0, 0.9, 0] }; })) {
          parts.length = ash.length = bombs.length = lava.length = 0;
          if (G.ok) { G.eticheta('cameră magmatică', [1.1, -1.75, 1.1], 0.42, -0.2, { align: 'left' }); G.eticheta('coș', [0.1, 0.9, 0.1], 0.5, 0.2, { align: 'left' }); G.eticheta('crater', [0, 2.6, 0], -0.5, 0.1); manometru(U); }
          return;
        }
        const shk = erupt || (ptime && press > 0.3) ? (2 + 10 * shake + press * 4) * 0.5 : 0, sx = nz(t, 1, 0.9) * shk * 1.6, sy = nz(t, 1.3, 3.1) * shk * 0.8;
        ctx.save(); ctx.translate(sx, sy);
        ctx.drawImage(scene(W, H, gy, U), 0, 0);
        /* cerul se întunecă de cenușă */
        if (dark > 0.01) { const dg = ctx.createLinearGradient(0, 0, 0, gy); dg.addColorStop(0, A.rgba('#1e1a1e', 0.85 * dark)); dg.addColorStop(1, A.rgba('#4a4044', 0.6 * dark)); ctx.fillStyle = dg; ctx.fillRect(-10, -10, W + 20, gy + 10); }

        /* conul vulcanului: profil concav, lumină din stânga */
        const prof = (x) => { const d = clamp((Math.abs(x - cx) - craterW) / (vw - craterW), 0, 1); return gy - vh * Math.pow(1 - d, 1.55); };
        const conePath = () => { ctx.beginPath(); ctx.moveTo(cx - vw - 4, gy + 2); for (let k = 0; k <= 40; k++) { const x = cx - vw + (vw - craterW) * k / 40; ctx.lineTo(x, prof(x) + (k < 40 ? N1(k * 0.9) * U * 0.006 : 0)); } ctx.quadraticCurveTo(cx, topY + U * 0.05, cx + craterW, topY); for (let k = 40; k >= 0; k--) { const x = cx + vw - (vw - craterW) * k / 40; ctx.lineTo(x, prof(x) + (k < 40 ? N1(k * 0.9 + 9) * U * 0.006 : 0)); } ctx.lineTo(cx + vw + 4, gy + 2); ctx.closePath(); };
        conePath();
        ctx.fillStyle = '#8c6a86'; ctx.fill(); A.grainFill(ctx, cx - vw * 0.7, topY, cx + vw * 0.8, gy, { dark: 0.42, light: 0.3 });
        ctx.save(); conePath(); ctx.clip();
        /* vegetație la poale */
        for (const [q, c] of [[0.3, '#7fae4e'], [0.17, '#4f8a42']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - vw - 6, gy + 4); for (let k = 0; k <= 60; k++) { const x = cx - vw + 2 * vw * k / 60; ctx.lineTo(x, gy - vh * q * (0.72 + 0.28 * Math.sin(k * 1.9 + q * 30)) - (k % 2 ? U * 0.018 : 0)); } ctx.lineTo(cx + vw + 6, gy + 4); ctx.closePath(); ctx.fill(); }
        /* ravene (dâre radiale) */
        ctx.lineCap = 'round';
        for (let i = 0; i < 18; i++) { const s = (i / 17) * 2 - 1, xs = cx + s * craterW * 1.2, xe = cx + s * vw * 0.95 + N1(i * 3.1) * U * 0.04; ctx.strokeStyle = i % 3 ? 'rgba(47,33,64,0.3)' : 'rgba(255,240,220,0.22)'; ctx.lineWidth = 1 + (i % 2); ctx.beginPath(); ctx.moveTo(xs, topY + 4); ctx.quadraticCurveTo(lerp(xs, xe, 0.4) + N1(i) * 6, lerp(topY, gy, 0.45), xe, gy); ctx.stroke(); }
        /* secțiune prin con: straturi alternante de lavă și cenușă */
        ctx.beginPath(); ctx.moveTo(cx - craterW * 1.4, topY); ctx.lineTo(cx + craterW * 1.4, topY); ctx.lineTo(cx + U * 0.55, gy); ctx.lineTo(cx - U * 0.55, gy); ctx.closePath(); ctx.clip();
        const lc = ['#5b3a5c', '#e0a86a', '#7a4a60', '#f0cf96', '#45304e', '#c9785a'];
        for (let k = 0; k <= 16; k++) { const off = k * U * 0.045; ctx.fillStyle = lc[k % lc.length]; ctx.beginPath(); ctx.moveTo(cx - vw * 1.2, prof(cx - vw * 1.2) + off); for (let q = 0; q <= 30; q++) { const x = cx - vw + 2 * vw * q / 30; ctx.lineTo(x, prof(x) + off + N1(q * 0.7 + k) * 2); } ctx.lineTo(cx + vw * 1.2, gy + 10); ctx.lineTo(cx - vw * 1.2, gy + 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(47,33,64,0.55)'; ctx.lineWidth = 1.4; ctx.stroke(); }
        ctx.restore();
        conePath(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.4, U * 0.009); ctx.lineJoin = 'round'; ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.2, U * 0.008); ctx.beginPath(); ctx.moveTo(cx - craterW * 1.4, topY + 2); ctx.lineTo(cx - U * 0.55, gy); ctx.moveTo(cx + craterW * 1.4, topY + 2); ctx.lineTo(cx + U * 0.55, gy); ctx.stroke();

        /* camera magmatică și coșul */
        const chY = gy + U * 0.5, chR = U * 0.3, erx = chR * 1.8 * (0.92 + press * 0.08), ery = chR * 0.78 * (0.92 + press * 0.08);
        ctx.fillStyle = '#2f2140'; ctx.beginPath(); ctx.ellipse(cx, chY, erx + 6, ery + 5, 0, 0, TAU); ctx.fill();
        const cwid = Math.max(4, U * (0.032 + press * 0.014));
        ctx.beginPath(); ctx.moveTo(cx - cwid - 5, chY - ery * 0.6); ctx.bezierCurveTo(cx - cwid - 6, gy, cx - cwid * 0.6 - 4, topY + vh * 0.5, cx - cwid * 0.8 - 3, topY); ctx.lineTo(cx + cwid * 0.8 + 3, topY); ctx.bezierCurveTo(cx + cwid * 0.6 + 4, topY + vh * 0.5, cx + cwid + 6, gy, cx + cwid + 5, chY - ery * 0.6); ctx.closePath(); ctx.fillStyle = '#2f2140'; ctx.fill();
        const mt = magmaTex();
        const surf = (y) => { ctx.beginPath(); ctx.moveTo(cx - erx - 4, y); for (let k = 0; k <= 24; k++) { const x = cx - erx - 4 + (erx * 2 + 8) * k / 24; ctx.lineTo(x, y + Math.sin(k * 0.9 + t * 2.2) * U * 0.006); } ctx.lineTo(cx + erx + 4, chY + ery + 4); ctx.lineTo(cx - erx - 4, chY + ery + 4); ctx.closePath(); };
        const magmaFill = (path, scroll, top) => { ctx.save(); path(); ctx.clip(); if (top !== undefined) { surf(top); ctx.clip(); } const hh = (chY + ery) - topY, oy = (scroll % hh); for (let y = chY + ery - oy - hh; y < chY + ery + hh; y += hh - 1) ctx.drawImage(mt, cx - erx, y, erx * 2, hh); ctx.restore(); };
        const conduit = () => { ctx.beginPath(); ctx.moveTo(cx - cwid, chY - ery * 0.6); ctx.bezierCurveTo(cx - cwid, gy, cx - cwid * 0.6, topY + vh * 0.5, cx - cwid * 0.8, topY + 2); ctx.lineTo(cx + cwid * 0.8, topY + 2); ctx.bezierCurveTo(cx + cwid * 0.6, topY + vh * 0.5, cx + cwid, gy, cx + cwid, chY - ery * 0.6); ctx.closePath(); };
        const cBase = chY - ery * 0.6, cTop = lerp(cBase, topY, cond), mTop = chY + ery - 2 * ery * mag;
        if (cond > 0.02) {
          /* în camera goală coșul nu „atârnă”: magma din coș se vede doar deasupra tavanului camerei; la erupție coloana coboară până la suprafața magmei */
          ctx.save(); ctx.beginPath(); ctx.rect(cx - erx, topY - 4, erx * 2, (mag > 0.9 ? cBase : chY - ery * 0.96) - topY + 4); ctx.clip();
          magmaFill(conduit, t * (20 + (erupt ? 120 : press * 40)), cTop); ctx.restore();
          if (erupt && mTop > chY - ery) magmaFill(() => { ctx.beginPath(); ctx.rect(cx - cwid * 0.8, chY - ery * 0.97, cwid * 1.6, mTop - (chY - ery * 0.97) + 2); }, t * 140);
        }
        const chamber = () => { ctx.beginPath(); ctx.ellipse(cx, chY, erx, ery, 0, 0, TAU); };
        magmaFill(chamber, t * 8, mTop);
        /* camera are chip: doarme când e liniște, se umflă și se încruntă când crește presiunea */
        if (mag > 0.55) A.face(ctx, cx, Math.max(chY - ery * 0.1, mTop + ery * 0.35), Math.max(7, erx * 0.13), erupt ? 'wow' : press > 0.6 ? 'strain' : press > 0.2 ? 'smile' : 'sleep', '#4a1526', 'rgba(232,85,60,0.7)');
        chamber(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.4, U * 0.009); ctx.stroke();
        /* pereții camerei goale: rocă întunecată, încă fierbinte */
        if (mag < 0.98) { ctx.save(); chamber(); ctx.clip(); const eg = ctx.createLinearGradient(0, chY - ery, 0, mTop); eg.addColorStop(0, 'rgba(20,12,10,0.55)'); eg.addColorStop(1, 'rgba(120,40,14,0.35)'); ctx.fillStyle = eg; ctx.fillRect(cx - erx, chY - ery, erx * 2, Math.max(0, mTop - (chY - ery))); ctx.strokeStyle = 'rgba(255,214,120,0.8)'; ctx.lineWidth = Math.max(1.5, U * 0.006); ctx.beginPath(); for (let k = 0; k <= 24; k++) { const x = cx - erx + erx * 2 * k / 24, y = mTop + Math.sin(k * 0.9 + t * 2.2) * U * 0.006; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
        /* rocă încălzită în jurul camerei (fenomenul: căldura magmei) */
        ctx.save(); ctx.translate(cx, chY); ctx.scale(1, ery / erx); const hg2 = ctx.createRadialGradient(0, 0, erx * 0.95, 0, 0, erx * 1.22); hg2.addColorStop(0, A.rgba('#ff7a2f', (0.25 + press * 0.3) * (0.4 + 0.6 * mag))); hg2.addColorStop(1, 'rgba(255,122,47,0)'); ctx.fillStyle = hg2; ctx.beginPath(); ctx.arc(0, 0, erx * 1.22, 0, TAU); ctx.fill(); ctx.restore();
        /* bule de gaz care urcă */
        for (let i = 0; i < 6 + gas * 18; i++) { const a = ((t * (0.25 + visc * -0.15 + 0.15) + i * 0.173) % 1), bx = cx + Math.sin(i * 9.1 + t) * cwid * 0.45, byy = chY - a * (chY - topY), br0 = (byy < cTop || (byy > cBase && byy < mTop)) ? 0 : 1, br = Math.max(1, cwid * (0.12 + (i % 3) * 0.06)); if (!br0) continue; ctx.fillStyle = 'rgba(255,244,200,0.75)'; ctx.beginPath(); ctx.arc(bx, byy, br, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(160,60,10,0.5)'; ctx.lineWidth = 0.8; ctx.stroke(); }
        /* craterul */
        ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(cx, topY + 1, craterW + 3, U * 0.018, 0, 0, TAU); ctx.fill();
        if (erupt || press > 0.4) { ctx.fillStyle = A.rgba('#ff8a2a', clamp(press * 1.4, 0.3, 1)); ctx.beginPath(); ctx.ellipse(cx, topY + 1, craterW * 0.8, U * 0.012, 0, 0, TAU); ctx.fill(); }

        /* râuri de lavă pe pantă (efuziv) */
        if (flow > 0 && ex <= 0.55 || erupt && ex <= 0.55) {
          for (const side of [-1, 1]) {
            const L = flow, n = 26, pts = [];
            for (let k = 0; k <= n; k++) { const f = k / n * L, x = cx + side * (craterW + (vw - craterW) * f + Math.sin(f * 9 + side) * U * 0.025 * f); pts.push([x, prof(x) - 1]); }
            if (pts.length < 2) continue;
            ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath(); A.smoothPath(ctx, pts); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(9, U * 0.05); ctx.stroke();
            ctx.strokeStyle = '#e8553c'; ctx.lineWidth = Math.max(6, U * 0.034); ctx.stroke();
            ctx.setLineDash([U * 0.03, U * 0.05]); ctx.lineDashOffset = -t * U * 0.08; ctx.strokeStyle = '#ffb040'; ctx.lineWidth = Math.max(2, U * 0.01); ctx.stroke(); ctx.setLineDash([]);
            ctx.restore();
            const e = pts[pts.length - 1]; ctx.fillStyle = '#f08a2e'; A.blob(ctx, e[0], e[1] + 1, Math.max(6, U * 0.032), t, { amp: 0.25, seed: side + 3, sy: 0.7 }); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); A.face(ctx, e[0], e[1], Math.max(2, U * 0.008), 'smile', INK);
          }
        }
        /* curgeri piroclastice (nori fierbinți pe pantă) */
        const pf = puff(true);
        for (let i = lava.length - 1; i >= 0; i--) { const l = lava[i]; l.p += dt * 0.5; if (l.p > 1) { lava.splice(i, 1); continue; } const x = cx + l.side * (craterW + (vw - craterW) * l.p), y = prof(x), r = U * (0.06 + l.p * 0.1); ctx.globalAlpha = 0.85 * (1 - l.p * 0.5); ctx.drawImage(pf, x - r, y - r * 1.2, r * 2, r * 2); ctx.globalAlpha = 1; }
        /* coloana de cenușă: urcă, se lățește și e dusă de vânt */
        for (let i = ash.length - 1; i >= 0; i--) {
          const a = ash[i]; const hgt = (gy - a.y) / (vh * 3);
          a.vx += (14 + hgt * 50) * dt * U / 300; a.vy *= Math.exp(-dt * 0.25); a.x += a.vx * dt; a.y += a.vy * dt; a.r += dt * U * 0.06; a.life -= dt * 0.1;
          if (a.life <= 0) { ash.splice(i, 1); continue; }
          ctx.globalAlpha = Math.min(1, a.life * 1.5) * 0.9; ctx.drawImage(puff(a.dk), a.x - a.r, a.y - a.r, a.r * 2, a.r * 2); ctx.globalAlpha = 1;
        }
        /* lavă aruncată (fântână) */
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.vy += 420 * dt * U / 300; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 0.45;
          if (p.life <= 0 || p.y > prof(p.x) + 2) { parts.splice(i, 1); continue; }
          const pa = Math.atan2(p.vy, p.vx), pr = (1.6 + p.life * 2.6) * Math.max(0.8, U / 300), c0 = Math.cos(pa), s0 = Math.sin(pa);
          ctx.fillStyle = ['#ffc23d', '#f08a2e', '#e8553c'][Math.min(2, Math.floor((1 - p.life) * 3.2))]; ctx.beginPath(); ctx.moveTo(p.x - c0 * pr * 3.4, p.y - s0 * pr * 3.4); ctx.quadraticCurveTo(p.x - s0 * pr * 1.3, p.y + c0 * pr * 1.3, p.x + c0 * pr, p.y + s0 * pr); ctx.quadraticCurveTo(p.x + s0 * pr * 1.3, p.y - c0 * pr * 1.3, p.x - c0 * pr * 3.4, p.y - s0 * pr * 3.4); ctx.fill();
        }
        if (parts.length > 500) parts.splice(0, 150);
        /* bombe vulcanice cu traiectorie */
        for (let i = bombs.length - 1; i >= 0; i--) {
          const b = bombs[i]; b.vy += 420 * dt * U / 300; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 4; b.trail.push([b.x, b.y]); if (b.trail.length > 18) b.trail.shift();
          if (b.y > Math.max(prof(b.x), b.x < cx - vw || b.x > cx + vw ? gy : 0) || b.y > H) { bombs.splice(i, 1); continue; }
          ctx.strokeStyle = 'rgba(80,70,70,0.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 4]); ctx.beginPath(); b.trail.forEach((q, k) => k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); ctx.setLineDash([]);
          ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); A.blob(ctx, 0, 0, b.r, 0, { amp: 0.3, seed: i % 5 }); ctx.fillStyle = '#7a4a60'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke(); ctx.fillStyle = '#ffc23d'; ctx.beginPath(); ctx.arc(b.r * 0.2, b.r * 0.1, b.r * 0.35, 0, TAU); ctx.fill(); ctx.restore();
        }
        ctx.restore();

        manometru(U);
        const fsz = A.labelSize(U), LB = A.LABEL_BG;
        A.label(ctx, 'cameră magmatică', cx + U * 0.2, gy + U * 0.3, { size: fsz, bg: LB, align: 'left', tx: cx + erx * 0.45, ty: chY - ery * 0.72 });
        A.label(ctx, 'coș', cx + U * 0.2, gy + U * 0.16, { size: fsz, bg: LB, align: 'left', tx: cx + cwid, ty: gy + U * 0.16 });
        A.label(ctx, 'crater', cx, topY - fsz * 1.6, { size: fsz, bg: LB });
      }
      return { frame: frame };
    }
  });
})();
