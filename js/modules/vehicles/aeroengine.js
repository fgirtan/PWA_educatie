/* Modul: Motoarele avionului — cu reacție (turboventilator) și cu elice */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 0 : d });
  const A = window.Art;
  const mixc = (a, b, t) => { const A = a.map((v, i) => Math.round(lerp(v, b[i], clamp(t, 0, 1)))); return 'rgb(' + A.join(',') + ')'; };

  defineModule({
    id: 'aeroengine', title: 'Motoarele avionului', sub: 'Motorul cu reacție și motorul cu elice',
    start: function (api) {
      const ctx = api.ctx;
      let mode = 'jet', thr = 0.55, ph = 0, parts = [], rpm = 2200, pitch = 18, vkmh = 120, pph = 0, flow = [], scr = 0;
      const bs = {};
      const rm = api.row('');
      [['jet', '✈️ Motorul cu reacție'], ['prop', '🛩️ Motorul cu elice']].forEach(([k, t]) => { bs[k] = api.button(rm, t, () => setMode(k)); });
      const rj = api.row(''), rp = api.row('');
      api.slider(rj, { label: 'Manetă de putere', min: 0, max: 1, step: 0.01, value: thr, fmt: (v) => v < 0.02 ? 'motor oprit' : v < 0.15 ? 'ralanti' : Math.round(v * 100) + '%', onInput: (v) => { thr = v; } });
      [['🛬 Ralanti', 0.12], ['🛫 Decolare', 1], ['☁️ Croazieră', 0.8]].forEach(([t, v]) => api.button(rj, t, () => { thr = v; rj.querySelector('input').value = v; rj.querySelector('input').dispatchEvent(new Event('input')); }));
      const infoJ = document.createElement('div'); infoJ.className = 'mod-readout'; rj.appendChild(infoJ);
      api.slider(rp, { label: 'Turația elicei', min: 0, max: 2700, step: 10, value: rpm, fmt: (v) => fmt(v) + ' rot/min', onInput: (v) => { rpm = v; } });
      api.slider(rp, { label: 'Pasul elicei (unghiul palei)', min: 5, max: 40, step: 1, value: pitch, fmt: (v) => v + '°', onInput: (v) => { pitch = v; } });
      api.slider(rp, { label: 'Viteza avionului', min: 0, max: 300, step: 5, value: vkmh, fmt: (v) => v + ' km/h', onInput: (v) => { vkmh = v; } });
      const infoP = document.createElement('div'); infoP.className = 'mod-readout'; rp.appendChild(infoP);
      const MSG = {
        jet: 'Motorul cu reacție lucrează în 4 pași: <b>aspiră</b> aer, îl <b>comprimă</b>, îl <b>arde</b> cu combustibil și îl <b>aruncă</b> înapoi cu viteză mare. Aerul aruncat înapoi împinge avionul înainte (legea a 3-a a lui Newton). Atinge o parte a motorului ca să afli ce face!',
        prop: 'Elicea e ca o <b>aripă care se învârte</b>: fiecare pală „taie” aerul și îl împinge înapoi, iar aerul împinge elicea (și avionul) înainte. Încearcă: crește turația, schimbă <b>pasul</b> elicei și viteza avionului. Ce se întâmplă când pala are unghiul prea mare?'
      };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rj.style.display = m === 'jet' ? '' : 'none'; rp.style.display = m === 'prop' ? '' : 'none'; api.say(MSG[m], 16000); api.layout(); }

      /* ---------------- MOTORUL CU REACȚIE ---------------- */
      const SEC = [
        { a: 0, b: 0.09, n: 'Admisia', t: 'Gura motorului: aici intră aerul. La decolare, un motor mare de avion aspiră peste o tonă de aer pe secundă!' },
        { a: 0.09, b: 0.14, n: 'Ventilatorul', t: 'Elicea uriașă din față (până la 3 m!). Cea mai mare parte din aer trece <b>pe lângă</b> miez (aer ocolitor) și dă ~80% din împingere. E mai liniștit și mai economic.' },
        { a: 0.15, b: 0.42, n: 'Compresorul', t: 'Rânduri de palete tot mai mici strâng aerul de zeci de ori. Aerul comprimat se încălzește și arde mult mai bine.' },
        { a: 0.42, b: 0.56, n: 'Camera de ardere', t: 'Aici se pulverizează combustibil (kerosen) și arde continuu. Gazele ajung la ~1.500–2.000°C — mai fierbinți decât punctul de topire al metalului, de aceea pereții sunt răciți cu aer.' },
        { a: 0.56, b: 0.73, n: 'Turbina', t: 'Gazele fierbinți învârt turbina. Ea e legată printr-un ax de compresor și de ventilator: motorul se ține singur în mișcare!' },
        { a: 0.73, b: 1, n: 'Ajutajul (evacuarea)', t: 'Gazele ies pe la spate cu viteză foarte mare. Aerul aruncat înapoi împinge motorul (și avionul) înainte — legea acțiunii și reacțiunii.' }
      ];
      const padL = () => 6;   // loc pentru bara de unelte din stânga
      function geo() { const W = api.freeW, U = api.unit, pl = padL(), L = Math.min((W - pl - 8) / 1.2, U * 3.3), R = L * 0.17, x0 = pl + Math.max(0, (W - pl - L * 1.2) / 2), cy = api.cy - U * 0.02; return { L: L, R: R, x0: x0, cy: cy, X: (f) => x0 + f * L }; }
      const Ro = (f) => f < 0.1 ? lerp(0.94, 1.02, f / 0.1) : f < 0.78 ? lerp(1.02, 0.84, (f - 0.1) / 0.68) : 0.84;
      const Rc = (f) => f < 0.15 ? 0 : f < 0.42 ? lerp(0.56, 0.32, (f - 0.15) / 0.27) : f < 0.56 ? 0.34 + 0.02 * Math.sin((f - 0.42) / 0.14 * Math.PI) : f < 0.73 ? lerp(0.34, 0.42, (f - 0.56) / 0.17) : f < 0.96 ? lerp(0.42, 0.27, (f - 0.73) / 0.23) : 0.27;
      const Rh = (f) => f < 0.07 ? 0 : f < 0.13 ? lerp(0, 0.17, (f - 0.07) / 0.06) : f < 0.9 ? 0.11 : f < 0.97 ? lerp(0.12, 0, (f - 0.9) / 0.07) : 0;
      function spawn(i) { const by = i % 5 < 3; return { f: -0.08 - Math.random() * 0.4, u: Math.random(), s: Math.random() < 0.5 ? -1 : 1, by: by, j: Math.random() }; }
      for (let i = 0; i < 170; i++) { const p = spawn(i); p.f = Math.random() * 1.25 - 0.05; parts.push(p); }
      function bladeRow(g, f, rIn, rOut, col, k, w, ph0) {
        const x = g.X(f);
        for (const s of [-1, 1]) for (let i = 0; i < k; i++) {
          const a = ph0 + i * Math.PI * 2 / k, vis = Math.sin(a), bw = Math.abs(vis) * w + 0.8;
          ctx.fillStyle = col; ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.cos(a));
          ctx.fillRect(x - bw / 2 + Math.cos(a) * w * 0.4, g.cy + s * rIn * g.R - (s < 0 ? (rOut - rIn) * g.R : 0), bw, (rOut - rIn) * g.R);
        }
        ctx.globalAlpha = 1;
      }
      function drawJet(dt, t) {
        const g = geo(), on = thr > 0.02, n1 = on ? 0.2 + 0.8 * thr : 0;
        ph += dt * n1 * 26;
        A.scene(ctx, api.W, api.H, 'lab'); { const w = g.R * 0.16, y = 54; for (const f of [0.3, 0.6]) { ctx.fillStyle = '#3a474d'; ctx.fillRect(g.X(f) - w, y, w * 2, g.cy - g.R * 1.05 - y); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(g.X(f) - w, y, w * 0.5, g.cy - g.R * 1.05 - y); } if (!A.REAL) { ctx.fillStyle = '#f2b822'; ctx.fillRect(g.X(0.24), g.cy - g.R * 1.22, g.L * 0.42, g.R * 0.13); } }
        const M3 = A.obImg && [0, 1, 2, 3, 4, 5].every((i) => A.obImg('motor' + i));
        if (M3) {
          const q = A.obImg('motor' + (((Math.floor(ph * 1.1) % 6) + 6) % 6)), s = g.L / 10 / (104.5088 * q.width / 1050); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(q, g.X(0) - 10.294 / 1050 * q.width * s, g.cy - 339.688 / 1050 * q.width * s, q.width * s, q.height * s);
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; const h = ctx.createLinearGradient(g.X(0.44), 0, g.X(0.97), 0); h.addColorStop(0, 'rgba(255,120,30,0)'); h.addColorStop(0.16, 'rgba(255,130,40,' + 0.42 * n1 + ')'); h.addColorStop(0.5, 'rgba(255,90,25,' + 0.24 * n1 + ')'); h.addColorStop(1, 'rgba(255,80,20,' + 0.1 * n1 + ')'); ctx.fillStyle = h; ctx.beginPath(); for (let f = 0.44; f <= 0.96; f += 0.02) ctx.lineTo(g.X(f), g.cy - Rc(f) * g.R); for (let f = 0.96; f >= 0.44; f -= 0.02) ctx.lineTo(g.X(f), g.cy + Rc(f) * g.R); ctx.closePath(); ctx.fill(); ctx.restore();
        } else {
        /* contur nacelă (tăietură longitudinală) */
        const prof = (fn, f0, f1, s) => { for (let f = f0; f <= f1 + 1e-6; f += 0.01) ctx.lineTo(g.X(f), g.cy + s * fn(f) * g.R); };
        // fundal canal ocolitor (bypass)
        for (const s of [-1, 1]) { ctx.fillStyle = 'rgba(80,150,220,0.16)'; ctx.beginPath(); ctx.moveTo(g.X(0.12), g.cy + s * Rc(0.15) * g.R); prof(Ro, 0.12, 0.78, s); for (let f = 0.78; f >= 0.15; f -= 0.01) ctx.lineTo(g.X(f), g.cy + s * Rc(f) * g.R); ctx.closePath(); ctx.fill(); }
        // miez: fundal după temperatură
        for (const s of [-1, 1]) { const gr = ctx.createLinearGradient(g.X(0.15), 0, g.X(0.96), 0); gr.addColorStop(0, 'rgba(90,150,210,0.28)'); gr.addColorStop(0.3, 'rgba(200,210,120,0.3)'); gr.addColorStop(0.45, 'rgba(255,140,50,' + (0.25 + 0.45 * n1) + ')'); gr.addColorStop(0.7, 'rgba(255,110,50,' + (0.2 + 0.3 * n1) + ')'); gr.addColorStop(1, 'rgba(255,90,40,0.15)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(g.X(0.15), g.cy + s * Rh(0.15) * g.R); prof(Rc, 0.15, 0.96, s); for (let f = 0.96; f >= 0.15; f -= 0.01) ctx.lineTo(g.X(f), g.cy + s * Rh(f) * g.R); ctx.closePath(); ctx.fill(); }
        // pereți: nacela exterioară și carcasa miezului
        ctx.lineWidth = 6; ctx.strokeStyle = '#aab4c4';
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(g.X(0), g.cy + s * Ro(0) * g.R); prof(Ro, 0, 0.78, s); ctx.stroke(); }
        const nac = ctx.createLinearGradient(0, g.cy - g.R * 1.1, 0, g.cy - g.R * 0.9); nac.addColorStop(0, '#f4f1e6'); nac.addColorStop(1, '#a9b6bb');
        for (const s of [-1, 1]) { ctx.fillStyle = nac; ctx.beginPath(); ctx.moveTo(g.X(0), g.cy + s * Ro(0) * g.R); prof(Ro, 0, 0.78, s); for (let f = 0.78; f >= 0; f -= 0.02) ctx.lineTo(g.X(f), g.cy + s * (Ro(f) + 0.09 + 0.05 * Math.sin(f * Math.PI)) * g.R); ctx.closePath(); ctx.fill(); A.grainFill(ctx, 0, g.cy + s * g.R * 1.16, 0, g.cy + s * g.R * 0.86, { dark: 0.3, light: 0.1 }); ctx.strokeStyle = '#2c3a42'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = '#d8452f'; ctx.fillRect(g.X(-0.02), g.cy - g.R * 1.3, g.L * 0.055, g.R * 2.6); ctx.fillStyle = '#24557f'; ctx.fillRect(g.X(0.6), g.cy - g.R * 1.3, g.L * 0.03, g.R * 2.6); ctx.restore(); }
        ctx.lineWidth = 4; ctx.strokeStyle = '#8a96a8';
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(g.X(0.15), g.cy + s * Rc(0.15) * g.R); prof(Rc, 0.15, 0.96, s); ctx.stroke(); }
        // ax și con
        ctx.fillStyle = '#5a6476'; ctx.fillRect(g.X(0.12), g.cy - Rh(0.5) * g.R, g.X(0.9) - g.X(0.12), Rh(0.5) * g.R * 2);
        ctx.fillStyle = '#c8d0dc'; ctx.beginPath(); ctx.moveTo(g.X(0.06), g.cy); ctx.quadraticCurveTo(g.X(0.09), g.cy - 0.17 * g.R, g.X(0.13), g.cy - 0.17 * g.R); ctx.lineTo(g.X(0.13), g.cy + 0.17 * g.R); ctx.quadraticCurveTo(g.X(0.09), g.cy + 0.17 * g.R, g.X(0.06), g.cy); ctx.fill();
        ctx.fillStyle = '#7a8496'; ctx.beginPath(); ctx.moveTo(g.X(0.9), g.cy - 0.12 * g.R); ctx.lineTo(g.X(0.97), g.cy); ctx.lineTo(g.X(0.9), g.cy + 0.12 * g.R); ctx.fill();
        // palete: ventilator, compresor, turbină
        bladeRow(g, 0.115, 0.17, Ro(0.115) - 0.03, '#d0d8e4', 8, g.L * 0.022, ph * 0.6);
        for (let i = 0; i < 9; i++) { const f = 0.165 + i * 0.03; bladeRow(g, f, 0.11, Rc(f) - 0.01, i < 4 ? '#9ab4d8' : '#8aa4c8', 7, g.L * 0.009, ph * (1 + i * 0.05) + i); }
        for (let i = 0; i < 5; i++) { const f = 0.585 + i * 0.03; bladeRow(g, f, 0.11, Rc(f) - 0.01, i < 2 ? '#f0b050' : '#d89848', 7, g.L * 0.011, ph * 1.2 + i * 0.7); }
        }
        // camera de ardere: căptușeală și flăcări
        for (const s of [-1, 1]) {
          if (!M3) { ctx.strokeStyle = 'rgba(220,200,180,0.7)'; ctx.lineWidth = 2; } if (!M3) ctx.strokeRect(g.X(0.435), g.cy + s * 0.15 * g.R - (s < 0 ? 0.16 * g.R : 0), g.X(0.55) - g.X(0.435), 0.16 * g.R);
          if (on) for (let k = 0; k < 7; k++) { const fx = g.X(0.45 + k * 0.014), fy = g.cy + s * 0.23 * g.R, fl = (0.5 + 0.5 * thr) * (0.75 + 0.25 * Math.sin(t * 17 + k * 1.7)); const fg = ctx.createRadialGradient(fx, fy, 0, fx + g.L * 0.012, fy, g.R * 0.11 * fl * 1.3); fg.addColorStop(0, 'rgba(255,255,210,0.95)'); fg.addColorStop(0.4, 'rgba(255,170,50,0.85)'); fg.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(fx + g.L * 0.01, fy, g.R * 0.13 * fl, g.R * 0.06 * fl, 0, 0, 6.3); ctx.fill(); }
        }
        // jet de evacuare
        if (on) { const ex = g.X(0.96); const jg = ctx.createLinearGradient(ex, 0, ex + g.L * 0.35, 0); jg.addColorStop(0, 'rgba(255,170,90,' + (0.35 + 0.4 * thr) + ')'); jg.addColorStop(1, 'rgba(255,120,60,0)'); ctx.fillStyle = jg; ctx.beginPath(); ctx.moveTo(ex, g.cy - 0.27 * g.R); ctx.quadraticCurveTo(ex + g.L * 0.2, g.cy - 0.34 * g.R * (1 + 0.05 * Math.sin(t * 9)), ex + g.L * 0.36, g.cy); ctx.quadraticCurveTo(ex + g.L * 0.2, g.cy + 0.34 * g.R, ex, g.cy + 0.27 * g.R); ctx.fill(); }
        // particule de aer
        for (const p of parts) {
          if (on) { const sp = p.by ? (p.f < 0.12 ? 1 : p.f < 0.78 ? 1.25 : 1.6) : (p.f < 0.15 ? 1 : p.f < 0.42 ? 0.72 : p.f < 0.56 ? 0.9 : p.f < 0.73 ? 1.3 : 2.1); p.f += dt * 0.18 * n1 * sp * (0.9 + p.j * 0.2); if (p.f > (p.by ? 1.15 : 1.3)) Object.assign(p, spawn(p.by ? 0 : 3)); }
          let r, col, a = 1;
          if (p.f < 0.12) { const top = Ro(Math.max(p.f, 0)) * 0.96, bot = p.f > 0.07 ? Rh(p.f) + 0.03 : 0.02; r = lerp(bot, top, p.by ? lerp(0.62, 1, p.u) : lerp(0, 0.55, p.u)); col = '#bfe6ff'; }
          else if (p.by) { const f = Math.min(p.f, 0.78), inR = (p.f < 0.15 ? 0.56 : Rc(f)) + 0.04, outR = (p.f < 0.78 ? Ro(f) : 0.84) - 0.04; r = lerp(inR, outR, p.u); if (p.f > 0.78) r = lerp(r, r * 0.95, (p.f - 0.78) * 2); col = '#9fd8ff'; a = p.f > 0.95 ? clamp(1 - (p.f - 0.95) / 0.2, 0, 1) : 1; }
          else { const f = Math.min(p.f, 0.96), inR = Rh(f) + 0.03, outR = Rc(f) - 0.03; r = lerp(inR, Math.max(inR + 0.02, outR), p.u); if (p.f > 0.96) r = r * (1 + (p.f - 0.96) * 0.6); col = p.f < 0.15 ? '#bfe6ff' : p.f < 0.42 ? mixc([160, 210, 255], [230, 240, 140], (p.f - 0.15) / 0.27) : p.f < 0.56 ? (Math.sin(t * 20 + p.j * 9) > 0 ? '#ffd060' : '#ff8030') : p.f < 0.73 ? '#ffb050' : '#ff7a40'; a = p.f > 0.96 ? clamp(1 - (p.f - 0.96) / 0.32, 0, 1) : 1; }
          ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(g.X(p.f), g.cy + p.s * r * g.R, 2.4, 0, 6.3); ctx.fill();
        }
        ctx.globalAlpha = 1;
        // săgeți: împingerea (înainte) și gazele (înapoi)
        const thrust = on ? Math.pow(thr, 1.6) * 120 : 0;
        const LS = A.labelSize(api.unit);
        if (thrust > 1) { const ax = g.X(0.3), ay = g.cy - g.R * 1.55, len = 30 + thrust * 1.3; A.arrow(ctx, ax + len, ay, ax - 16, ay, { color: '#9be15d', width: 7 }); A.label(ctx, 'împingere: avionul merge înainte', Math.min(ax + len * 0.5 + 40, api.freeW - LS * 9), ay - LS * 1.5, { size: LS, color: '#c8f59a' }); }
        // etichete
        { const nar = api.freeW < 620, ls = nar ? 11.5 : LS * 0.95; SEC.forEach((q, i) => { const xm = g.X((q.a + q.b) / 2), yb = g.cy + g.R * (nar ? 0.98 : 1.34) + (nar ? i % 3 : i % 2) * ls * 2.1, r = i < 2 ? 1.08 : i === 2 ? 0.42 : 0.36; A.label(ctx, q.n, A.clamp(xm, padL() + ls * 4, api.freeW - ls * 5.2), yb + ls, { size: ls, tx: xm, ty: g.cy + g.R * r * 0.9 }); });
          A.label(ctx, nar ? 'aer ocolitor' : 'aer ocolitor (bypass) →', g.X(0.5), g.cy - g.R * 0.66, { size: ls, color: '#9fd8ff' }); }
        const n1p = Math.round(n1 * 100);
        infoJ.innerHTML = on ? '<b>Turație ventilator:</b> ' + n1p + '% · <b>Împingere:</b> ~' + fmt(thrust) + ' kN · <b>Aer aspirat:</b> ~' + fmt(thr * 1100) + ' kg/s · <b>Temperatură în camera de ardere:</b> ~' + fmt(400 + thr * 1400) + '°C' : 'Motorul e oprit. Mută maneta ca să-l pornești.';
      }

      /* ---------------- MOTORUL CU ELICE ---------------- */
      function drawProp(dt, t) {
        const W = api.freeW, U = api.unit, cx = api.cx, cy = api.cy - U * 0.08, R = Math.min(U * 0.62, 130), xp = Math.max(padL() + R * 0.3 + 20, cx - Math.min(W * 0.18, U * 0.9));
        const om = rpm / 60 * Math.PI * 2; pph += om * dt * 0.25;               // încetinit, ca să se vadă palele
        const v = vkmh / 3.6, rTip = 0.95, helix = Math.atan2(v, Math.max(1, om * rTip * 0.75)) * 180 / Math.PI;
        const aoa = pitch - helix, stall = aoa > 16, ct = rpm < 50 ? 0 : aoa < -2 ? 0 : stall ? Math.max(0.15, 1 - (aoa - 16) * 0.08) * 0.85 : (aoa + 2) / 18;
        const T = 3600 * Math.pow(rpm / 2700, 2) * clamp(ct, 0, 1.05) * (1 - v / 140 * 0.3);
        /* cer, câmp și dealuri care trec după viteză */
        scr += dt * (20 + vkmh * 2.4); const gy = api.cy + U * 0.72, LS = A.labelSize(U);
        A.skyFill(ctx, 'aeroengine', api.W, gy, api.H); A.cloud(ctx, api.W - ((scr * 0.12 + 120) % (api.W + 300)) + 120, cy - U * 0.78, U * 0.16, 0.9); A.cloud(ctx, api.W - ((scr * 0.08 + 620) % (api.W + 300)) + 120, cy - U * 0.6, U * 0.11, 0.75);
        ctx.save(); ctx.translate(api.W, 0); ctx.scale(-1, 1); A.land(ctx, 0, api.W, gy + 4, U / 420, -scr * 0.8, { kind: 'wild', pal: 'toamna', skip: 'near' }); A.field(ctx, 0, api.W, gy, api.H, U / 420, -scr * 0.8, { top: '#b9ab5e', bot: '#6f7a44' }); ctx.restore();
        /* aerodromul: hangare, mâneca de vânt, balize */
        { const s = U / 420, per = Math.max(api.W + 400 * s, 1700 * s), at = (o) => api.W + 200 * s - ((o * s - scr * 0.45) % per + per) % per, hang = (x, col) => { ctx.beginPath(); ctx.moveTo(x - 62 * s, gy + 6); ctx.lineTo(x - 62 * s, gy - 26 * s); ctx.quadraticCurveTo(x, gy - 78 * s, x + 62 * s, gy - 26 * s); ctx.lineTo(x + 62 * s, gy + 6); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); A.grainFill(ctx, x - 62 * s, 0, x + 90 * s, 0, { dark: 0.3, light: 0.1 }); ctx.fillStyle = '#2c3a42'; ctx.fillRect(x - 42 * s, gy - 30 * s, 84 * s, 30 * s + 6); ctx.fillStyle = 'rgba(255,240,200,0.16)'; for (let i = 0; i < 6; i++) ctx.fillRect(x - 42 * s + i * 14 * s, gy - 30 * s, 1.5, 30 * s + 6); };
          hang(at(200), '#c9634a'); hang(at(340), '#7fa0a6'); hang(at(1180), '#d9b25a');
          const wx = at(760); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(wx, gy + 8); ctx.lineTo(wx, gy - 92 * s); ctx.stroke(); ctx.save(); ctx.translate(wx, gy - 88 * s); ctx.rotate(0.9 - Math.min(0.85, vkmh / 240) + Math.sin(t * 5) * 0.05); for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#f6ecd2' : '#e8553a'; ctx.beginPath(); ctx.moveTo(i * 15 * s, (-9 + i * 1.3) * s); ctx.lineTo((i + 1) * 15 * s, (-9 + (i + 1) * 1.3) * s); ctx.lineTo((i + 1) * 15 * s, (9 - (i + 1) * 1.3) * s); ctx.lineTo(i * 15 * s, (9 - i * 1.3) * s); ctx.fill(); } ctx.restore(); }
        /* avionul de școală, văzut din lateral, cu botul spre stânga */
        const P = (x, y) => [xp + x * R, cy + y * R], path = (d) => { ctx.beginPath(); d.forEach((q, k) => { const a = P(q[0], q[1]); if (!k) ctx.moveTo(a[0], a[1]); else if (q.length > 2) { const b = P(q[2], q[3]); ctx.quadraticCurveTo(a[0], a[1], b[0], b[1]); } else ctx.lineTo(a[0], a[1]); }); ctx.closePath(); };
        const skin = (col, y0, y1) => { ctx.fillStyle = col; ctx.fill(); A.grainFill(ctx, 0, cy + y0 * R, 0, cy + y1 * R, { dark: 0.3, light: 0.14 }); ctx.strokeStyle = '#233039'; ctx.lineWidth = 1.8; ctx.stroke(); };
        const len = Math.min(5.2, Math.max(3.6, (W - xp) / R * 0.94));
        const P3 = A.REAL && A.obk && A.obImg('av_p') && A.obImg('bloc_p'), Rq = P3 ? R * Math.min(1, len / 5.1) : R; let E0, ew, eh;
        if (P3) {
          A.obk(ctx, 'av_p', xp, cy, Rq, [1700, 776, -26.95, 422.76, 335.55]); E0 = [xp + 0.34 * Rq, cy - 0.34 * Rq]; ew = Rq * 1.06; eh = Rq * 0.68; A.obk(ctx, 'bloc_p', E0[0], E0[1], Rq, [900, 586, 19.64, 17.25, 812]);
          const met = (x0, x1, y0, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#5d636b'); g.addColorStop(0.3, '#f1f3f5'); g.addColorStop(0.6, '#a9afb6'); g.addColorStop(1, '#4a4f56'); return g; };
          const ay = E0[1] + eh * 0.76, cr = Rq * 0.062; ctx.lineCap = 'round';
          ctx.fillStyle = met(0, 0, ay - Rq * 0.03, ay + Rq * 0.03); ctx.fillRect(xp - Rq * 0.02, ay - Rq * 0.028, Rq * 0.42, Rq * 0.056);
          for (let i = 0; i < 3; i++) { const x = E0[0] + ew * (0.2 + i * 0.3), ang = pph * 0.5 + i * 2.1, jx = x + Math.sin(ang) * cr, jy = ay + Math.cos(ang) * cr, py = E0[1] + Rq * 0.145 + Math.cos(ang) * cr, cw = Rq * 0.198;
            if (rpm > 50 && Math.cos(ang) < -0.8) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, E0[1] + Rq * 0.05, 0, x, E0[1] + Rq * 0.05, cw * 0.62); g.addColorStop(0, 'rgba(255,240,190,1)'); g.addColorStop(0.4, 'rgba(255,150,40,0.85)'); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - cw / 2, E0[1] + Rq * 0.035, cw, Math.max(2, py - E0[1] - Rq * 0.035)); ctx.restore(); }
            ctx.strokeStyle = '#22262b'; ctx.lineWidth = Rq * 0.05; ctx.beginPath(); ctx.moveTo(x, py + Rq * 0.05); ctx.lineTo(jx, jy); ctx.stroke(); ctx.strokeStyle = '#b9bfc6'; ctx.lineWidth = Rq * 0.032; ctx.stroke();
            ctx.fillStyle = met(x - cw / 2, x + cw / 2, 0, 0); A.roundRectPath(ctx, x - cw / 2, py, cw, Rq * 0.1, 2); ctx.fill(); ctx.fillStyle = 'rgba(20,24,28,0.75)'; ctx.fillRect(x - cw / 2, py + Rq * 0.02, cw, 1.4); ctx.fillRect(x - cw / 2, py + Rq * 0.042, cw, 1.4);
            ctx.strokeStyle = '#8d949c'; ctx.lineWidth = Rq * 0.05; ctx.beginPath(); ctx.moveTo(x, ay); ctx.lineTo(jx, jy); ctx.stroke(); ctx.fillStyle = met(jx - Rq * 0.04, jx + Rq * 0.04, jy - Rq * 0.04, jy + Rq * 0.04); ctx.beginPath(); ctx.arc(jx, jy, Rq * 0.04, 0, 7); ctx.fill();
            if (i < 2) { ctx.fillStyle = met(0, 0, ay - Rq * 0.026, ay + Rq * 0.026); ctx.fillRect(x + ew * 0.09, ay - Rq * 0.026, ew * 0.12, Rq * 0.052); } }
        } else {
        /* coada */
        path([[len * 0.82, -0.3], [len * 0.9, -1.12], [len * 0.99, -1.14], [len, -0.16]]); skin('#d8452f', -1.1, 0.2);
        /* trenul de aterizare */
        ctx.strokeStyle = '#3a474d'; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round'; for (const [a, b, c] of [[0.62, 0.3, 0.5], [1.75, 0.34, 1.95]]) { const p = P(a, b), q = P(c, 0.84); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(q[0], q[1], R * 0.16, 0, 7); ctx.fillStyle = '#23282c'; ctx.fill(); ctx.beginPath(); ctx.arc(q[0], q[1], R * 0.07, 0, 7); ctx.fillStyle = '#c9d0cf'; ctx.fill(); }
        /* fuzelajul */
        path([[0.14, -0.26], [0.34, -0.47, 1.1, -0.46], [1.5, -0.47], [1.86, -0.98, 2.16, -0.98], [2.9, -1.0, 3.3, -0.44], [len, -0.2], [len + 0.04, 0.02], [len * 0.62, 0.3, 2.4, 0.42], [0.7, 0.46, 0.14, 0.24]]); skin('#f2ead2', -0.7, 0.6);
        /* cabina */
        path([[1.64, -0.48], [1.92, -0.88, 2.18, -0.88], [2.3, -0.88], [2.3, -0.45]]); ctx.fillStyle = '#8fc7d6'; ctx.fill(); ctx.stroke(); path([[2.38, -0.45], [2.38, -0.88], [2.86, -0.86, 3.08, -0.43]]); ctx.fillStyle = '#8fc7d6'; ctx.fill(); ctx.stroke();
        { const h = P(2.06, -0.6); ctx.save(); path([[1.64, -0.48], [1.92, -0.88, 2.18, -0.88], [2.3, -0.88], [2.3, -0.45]]); ctx.clip(); ctx.fillStyle = '#e0aa7c'; ctx.beginPath(); ctx.arc(h[0], h[1], R * 0.115, 0, 7); ctx.fill(); ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.arc(h[0] + R * 0.02, h[1] - R * 0.03, R * 0.125, 2.6, 6.6); ctx.fill(); ctx.fillStyle = '#2d6a86'; ctx.fillRect(h[0] - R * 0.14, h[1] + R * 0.1, R * 0.32, R * 0.2); ctx.restore(); }
        /* dunga și aripa */
        path([[1.55, -0.14], [len, -0.06], [len + 0.02, 0.0], [1.55, 0.02]]); ctx.fillStyle = '#d8452f'; ctx.fill();
        path([[1.3, 0.3], [1.5, 0.16, 2.2, 0.2], [2.9, 0.3], [2.1, 0.4, 1.3, 0.3]]); skin('#d8452f', 0, 0.6);
        /* motorul cu pistoane, văzut prin capotă */
        E0 = P(0.34, -0.34); ew = R * 1.06; eh = R * 0.68; A.roundRectPath(ctx, E0[0], E0[1], ew, eh, 5); ctx.fillStyle = '#26343c'; ctx.fill(); ctx.strokeStyle = '#f2b822'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
        const crank = pph * 0.5, ay0 = cy + R * 0.1;
        for (let i = 0; i < 3; i++) { const x = E0[0] + ew * (0.2 + i * 0.3), ang = crank + i * 2.1, py = cy - R * 0.15 + Math.cos(ang) * R * 0.065, cw = R * 0.2; ctx.fillStyle = '#7c8b90'; for (let k = 0; k < 4; k++) ctx.fillRect(x - cw * 0.66, cy - R * 0.3 + k * R * 0.068, cw * 1.32, R * 0.036); ctx.fillStyle = '#4a5a61'; ctx.fillRect(x - cw / 2, cy - R * 0.31, cw, R * 0.29); ctx.fillStyle = '#e6e2d2'; ctx.fillRect(x - cw * 0.42, py, cw * 0.84, R * 0.09); const jx = x + Math.sin(ang) * R * 0.05, jy = ay0 + Math.cos(ang) * R * 0.05; ctx.strokeStyle = '#e0a23c'; ctx.lineWidth = Math.max(2.5, R * 0.032); ctx.beginPath(); ctx.moveTo(x, py + R * 0.06); ctx.lineTo(jx, jy); ctx.stroke(); ctx.fillStyle = '#c6d0d0'; ctx.beginPath(); ctx.arc(jx, jy, R * 0.035, 0, 7); ctx.fill(); if (rpm > 50 && Math.cos(ang) < -0.86) { ctx.fillStyle = '#ffcf4a'; ctx.beginPath(); ctx.arc(x, cy - R * 0.25, R * 0.06, 0, 7); ctx.fill(); ctx.fillStyle = '#ff7a2c'; ctx.beginPath(); ctx.arc(x, cy - R * 0.25, R * 0.032, 0, 7); ctx.fill(); } }
        A.cylinder(ctx, xp, ay0 - R * 0.14, R * 0.36, R * 0.08, '#9aa7aa'); ctx.strokeStyle = '#9aa7aa'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.moveTo(E0[0], ay0); ctx.lineTo(E0[0] + ew * 0.94, ay0); ctx.stroke();
        }
        A.label(ctx, 'motor cu pistoane', E0[0] + ew * 1.25, E0[1] + eh * 1.9, { size: LS, align: 'left', tx: E0[0] + ew * 0.9, ty: E0[1] + eh * 0.85 });
        // fluxul de aer: încet înainte de elice, rapid după (suflul elicei)
        if (!flow.length) for (let i = 0; i < 90; i++) flow.push({ x: Math.random(), y: (Math.random() * 2 - 1) * 1.4, j: Math.random() });
        const v0 = 0.05 + v * 0.0012, vb = v0 + (T / 3600) * 0.35;
        for (const p of flow) {
          const inDisc = Math.abs(p.y) < 0.95, ax = (lerp(-0.1, 1.1, p.x)), X = xp - W * 0.45 + ax * W * 0.95;
          const after = X > xp; p.x += dt * (inDisc && after ? vb : v0) * (0.8 + p.j * 0.4); if (p.x > 1) { p.x = 0; p.y = (Math.random() * 2 - 1) * 1.4; }
          const yy = inDisc && after ? p.y * lerp(1, 0.78, clamp((X - xp) / (W * 0.25), 0, 1)) : p.y;
          ctx.fillStyle = inDisc ? 'rgba(255,255,255,' + (after ? 0.9 : 0.6) + ')' : 'rgba(255,255,255,0.45)'; ctx.fillRect(X, cy + yy * R, inDisc && after ? 14 : 6, 2.2);
        }
        // elicea: 2 pale, văzute din lateral (scurtate de perspectivă)
        if (rpm > 600) { ctx.fillStyle = 'rgba(40,46,52,' + clamp((rpm - 600) / 3000, 0, 0.3) + ')'; ctx.beginPath(); ctx.ellipse(xp, cy, R * 0.07, R, 0, 0, 6.3); ctx.fill(); }
        for (let i = 0; i < 2; i++) { const a = pph + i * Math.PI, e = Math.cos(a) * R, ch = R * 0.055 + Math.abs(Math.sin(a)) * R * 0.12 * (pitch / 25); ctx.beginPath(); ctx.moveTo(xp - ch * 0.5, cy); ctx.quadraticCurveTo(xp - ch, cy + e * 0.5, xp - ch * 0.3, cy + e); ctx.lineTo(xp + ch * 0.3, cy + e); ctx.quadraticCurveTo(xp + ch * 0.6, cy + e * 0.5, xp + ch * 0.5, cy); ctx.closePath(); if (P3) { const g = ctx.createLinearGradient(xp - ch, 0, xp + ch, 0); g.addColorStop(0, '#16181b'); g.addColorStop(0.35, '#6d7279'); g.addColorStop(0.55, '#2b2e33'); g.addColorStop(1, '#0c0d0f'); ctx.fillStyle = g; ctx.fill(); } else { ctx.fillStyle = '#9a5a30'; ctx.fill(); A.grainFill(ctx, xp - ch, 0, xp + ch, 0, { dark: 0.3, light: 0.2 }); } if (!P3) { ctx.strokeStyle = '#3c2214'; ctx.lineWidth = 1.2; ctx.stroke(); } ctx.fillStyle = '#f2b822'; ctx.fillRect(xp - ch * 0.42, cy + e * 0.88, ch * 0.84, e * 0.12); }
        if (!(P3 && A.obk(ctx, 'spin_p', xp + R * 0.03, cy, R * 1.05, [694, 900, 422.57, 450, 2079.69]))) {
        ctx.beginPath(); ctx.moveTo(xp - R * 0.2, cy); ctx.quadraticCurveTo(xp - R * 0.1, cy - R * 0.17, xp + R * 0.12, cy - R * 0.2); ctx.lineTo(xp + R * 0.12, cy + R * 0.2); ctx.quadraticCurveTo(xp - R * 0.1, cy + R * 0.17, xp - R * 0.2, cy); skin('#d8452f', -0.2, 0.3);
        }
        // săgeata de tracțiune
        if (T > 20) { const ay = cy - R * 1.24, len2 = 20 + T / 3600 * 140; A.arrow(ctx, xp + len2, ay, xp - 20, ay, { color: '#9be15d', width: 7 }); A.label(ctx, 'tracțiune: ~' + fmt(T) + ' N', Math.min(xp + len2 + 14, api.freeW - LS * 11), ay, { size: LS, align: 'left', color: '#c8f59a' }); }
        // lupa: pala văzută în secțiune, o „aripă care se învârte”
        const mr = Math.min(R * 0.86, W * 0.2, 104), ox = Math.max(padL() + mr + 12, xp - R * 0.3), oy = Math.min(cy + R * 1.05 + mr, api.cy + U - mr - 6);
        ctx.strokeStyle = '#f2b822'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xp, cy + R * 0.72); ctx.lineTo(ox, oy - mr); ctx.stroke(); ctx.beginPath(); ctx.arc(ox, oy, mr + 6, 0, 7); ctx.fillStyle = '#f2b822'; ctx.fill(); ctx.beginPath(); ctx.arc(ox, oy, mr, 0, 7); ctx.fillStyle = '#163247'; ctx.fill(); ctx.save(); ctx.clip();
        { const ha = (90 - helix) * Math.PI / 180, dx = Math.sin(helix * Math.PI / 180), dy = -Math.cos(helix * Math.PI / 180); ctx.strokeStyle = 'rgba(159,216,255,0.75)'; ctx.lineWidth = 2.4; const o = (t * 46) % 34; for (let k = -4; k <= 4; k++) { ctx.beginPath(); for (let u = -mr * 1.3 + o; u < mr * 1.3; u += 34) { const x = ox + dx * u + k * mr * 0.3, y = oy + dy * u; ctx.moveTo(x, y); ctx.lineTo(x + dx * 15, y + dy * 15); } ctx.stroke(); } }
        ctx.restore(); ctx.save(); ctx.translate(ox, oy); ctx.rotate(-pitch * Math.PI / 180 + Math.PI / 2); const q = mr / 62; ctx.scale(q, q);
        ctx.beginPath(); ctx.moveTo(-32, 0); ctx.quadraticCurveTo(-22, -12, 8, -8); ctx.quadraticCurveTo(28, -4, 36, 0); ctx.quadraticCurveTo(12, 4, -32, 0); ctx.fillStyle = stall ? '#f0785a' : '#c98a50'; ctx.fill(); ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
        { const lf = clamp(ct, 0, 1) * mr * 0.66; if (lf > 4) A.arrow(ctx, ox, oy, ox - lf, oy, { color: '#9be15d', width: 6 }); A.arrow(ctx, ox + mr * 0.62, oy - mr * 0.34, ox + mr * 0.62, oy + mr * 0.42, { color: '#ffc52e', width: 5 });
          A.label(ctx, 'unghi de atac: ' + Math.round(aoa) + '°' + (stall ? ' → angajare!' : ''), ox + mr + 16, oy + mr * 0.5, { size: LS, align: 'left', color: stall ? '#ffb09a' : '#ffffff' }); A.label(ctx, 'pala, tăiată în două', ox + mr + 16, oy + mr * 0.5 - LS * 2, { size: LS, align: 'left', color: '#ffe08a' }); }
        infoP.innerHTML = '<b>Tracțiune:</b> ~' + fmt(T) + ' N · <b>Unghi de atac al palei:</b> ' + Math.round(aoa) + '°' + (stall ? ' · <b style="color:#ff9a7a">pala e în angajare: împinge puțin!</b>' : aoa < 0 ? ' · <i>pasul e prea mic pentru viteza asta</i>' : '') + ' · <i>Pas mic = bun la decolare, pas mare = bun în croazieră</i>';
      }
      api.pointer({ down: (x, y) => { if (mode !== 'jet') return; const g = geo(), f = (x - g.x0) / g.L; if (Math.abs(y - g.cy) > g.R * 1.5) return; const s = SEC.find((q) => f >= q.a && f <= q.b); if (s) api.say('<b>' + s.n + '.</b> ' + s.t, 14000); } });
      setMode('jet');
      return { frame: function (dt, t) { if (mode === 'jet') drawJet(dt, t); else drawProp(dt, t); } };
    }
  });
})();
