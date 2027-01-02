/* MODUL: EXPLOZII COSMICE — viața unei stele + „atinge cerul” */
defineModule({
  id: 'explosions',
  title: 'Explozii cosmice',
  sub: 'Cum mor stelele și ce se naște din ele',
  start: function (api) {
    const ctx = api.ctx, TAU = Math.PI * 2;
    let mode = 'life';
    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const fmtN = (v) => v.toLocaleString('ro-RO', { maximumFractionDigits: 1 });
    function glow(x, y, r, rgb, a) {
      if (r <= 0 || a <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.4, 'rgba(' + rgb + ',' + (a * 0.35) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }

    /* ---------- fundal: cer adânc cu nebuloase (pre-randat) ---------- */
    function bg() {
      const tex = Art.cached('expl-bg-space', api.W, api.H, (c, w, h) => {
        Art.scene(c, w, h, 'space');
        let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const n = Math.round(w * h / 9000);
        for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(225,232,255,' + (0.25 + rnd() * 0.4).toFixed(2) + ')'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 0.5 + rnd() * 0.9, 0, TAU); c.fill(); }
      });
      ctx.drawImage(tex, 0, 0, api.W, api.H);
    }

    /* ---------- stea cu suprafață granulară (texturi în cache) ---------- */
    const PAL = {
      red: ['#ffe0c0', '#ffa060', '#ff6a30', '#a02a10'],
      yellow: ['#fffbe6', '#ffe08a', '#ffab3d', '#d0581a'],
      white: ['#ffffff', '#fff4d8', '#ffd890', '#d08a40'],
      blue: ['#ffffff', '#d8e6ff', '#90b4ff', '#4060d0'],
      giant: ['#ffd6a8', '#ff8a48', '#d8401e', '#6a1406'],
      dwarf: ['#ffffff', '#eef4ff', '#c0d2ff', '#7a92e0']
    };
    function rgbOf(name) { const h = Art.hex(PAL[name][2]); return h.join(','); }
    function drawStar(x, y, r, name, t, o) {
      o = o || {}; const big = !!o.big, a = o.alpha === undefined ? 1 : o.alpha, rgb = rgbOf(name);
      ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
      glow(x, y, r * (big ? 1.5 : 2.2), rgb, 0.22);
      ctx.globalCompositeOperation = 'source-over';
      const cols = (n) => { const p = PAL[n]; return [p[1], Art.mix(p[1], p[2], 0.7), p[2], p[3]]; };
      Art.star(ctx, x, y, r, t, cols(name), { len: big ? 0.3 : 0.55, face: r > 9 && !Art.REAL });
      if (o.mix && o.mix[1] > 0.01) { ctx.globalAlpha = a * o.mix[1]; Art.star(ctx, x, y, r, t, cols(o.mix[0]), { len: big ? 0.3 : 0.55 }); }
      ctx.restore();
    }

    /* nor moale (sprite în cache, câte unul pe culoare) */
    const INK = '#1a1230', hexOf = (rgb) => '#' + rgb.split(',').map((v) => (+v).toString(16).padStart(2, '0')).join('');
    const puff = (rgb) => Art.cached('expl-puff2-' + rgb, 128, 128, (c, w) => { const R = w / 2, n = 8, r = w * 0.36, col = Art.mix(hexOf(rgb), '#fff3d6', 0.12); c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, b = TAU / n; if (!i) c.moveTo(R + r, R); c.quadraticCurveTo(R + Math.cos(a + b / 2) * r * 1.45, R + Math.sin(a + b / 2) * r * 1.45, R + Math.cos(a + b) * r, R + Math.sin(a + b) * r); } c.closePath(); c.fillStyle = col; c.fill(); Art.grainFill(c, 0, 0, w, w, { dark: 0.24, light: 0.3 }); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
      c.fillStyle = '#fff8e6'; for (let i = 0; i < 5; i++) { const a = i * 2.4 + 0.5, d = r * (0.25 + i * 0.13), x = R + Math.cos(a) * d, y = R + Math.sin(a) * d, s = i % 2 ? 2.6 : 4.6; c.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? s * 0.35 : s, e = k * Math.PI / 4; c.lineTo(x + Math.cos(e) * q, y + Math.sin(e) * q); } c.closePath(); c.fill(); } });
    /* ---------- nebuloasă colorată (resturi de stea) ---------- */
    const N3 = () => Art.obImg && Art.obImg('neb_sn') && Art.obImg('neb_pl');
    function nebula(x, y, R, t, a, cols, seed) {
      if (a <= 0.01 || R < 2) return;
      if (N3()) { const pl = cols[0] === '90,220,210', q = Art.obImg(pl ? 'neb_pl' : 'neb_sn'), r = R * (pl ? 1.25 : 1.32); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingQuality = 'high'; ctx.translate(x, y); ctx.rotate(seed * 1.7 + t * 0.008); ctx.globalAlpha = clamp(a, 0, 1); ctx.drawImage(q, -r, -r, r * 2, r * 2); ctx.rotate(2.1 - t * 0.014); ctx.globalAlpha *= 0.45; const k = r * (0.62 + 0.02 * Math.sin(t * 0.7)); ctx.drawImage(q, -k, -k, k * 2, k * 2); ctx.restore(); return; }
      ctx.save();
      for (let k = cols.length - 1; k >= 0; k--) {
        const spr = puff(cols[k]), rr = R * (0.3 + k * 0.17), n = 7 + k * 3;
        for (let i = 0; i < n; i++) {
          const ang = i / n * TAU + seed + k * 0.6, nz = Art.noise1(seed * 3 + i * 0.83 + k * 7 + t * 0.15);
          const d = rr * (0.85 + 0.3 * nz), sz = R * (0.34 + 0.1 * Art.noise1(seed + i * 1.7 + k * 3));
          ctx.globalAlpha = clamp(a * 2.2, 0, 1);
          ctx.drawImage(spr, x + Math.cos(ang) * d - sz, y + Math.sin(ang) * d * 0.92 - sz, sz * 2, sz * 2);
        }
      }
      ctx.restore();
    }
    /* filamente: dâre scurte orientate radial */
    function filaments(x, y, R, list, a, palette, sy) {
      if (a <= 0.01) return;
      if (N3()) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (const p of list) { const d = p.sp * R, c = Math.cos(p.a), s = Math.sin(p.a) * (sy || 1), l = R * 0.05 * p.sp + p.s, x1 = x + c * d, y1 = y + s * d; ctx.globalAlpha = clamp(a * 0.55, 0, 1); ctx.strokeStyle = 'rgb(' + palette(p.h) + ')'; ctx.lineWidth = 0.5 + p.s * 0.35; ctx.beginPath(); ctx.moveTo(x1 - c * l, y1 - s * l); ctx.lineTo(x1, y1); ctx.stroke(); } ctx.restore(); return; }
      ctx.save();
      for (const p of list) {
        const d = p.sp * R, c = Math.cos(p.a), s = Math.sin(p.a), k = sy || 1, len = 5 + p.s * 4 + R * 0.07 * p.sp, w = 1.2 + p.s * 0.9;
        ctx.globalAlpha = clamp(a * 1.6, 0, 1); ctx.fillStyle = 'rgb(' + palette(p.h) + ')'; ctx.beginPath(); ctx.moveTo(x + c * d, y + s * d * k); ctx.lineTo(x + c * (d - len * 0.3) - s * w, y + (s * (d - len * 0.3) + c * w) * k); ctx.lineTo(x + c * (d - len), y + s * (d - len) * k); ctx.lineTo(x + c * (d - len * 0.3) + s * w, y + (s * (d - len * 0.3) - c * w) * k); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    /* undă de șoc: inel gros cu gradient */
    function shock(x, y, R, a, rgb) {
      if (R < 2 || a <= 0.01) return;
      if (N3()) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= clamp(a, 0, 1); const g = ctx.createRadialGradient(x, y, R * 0.78, x, y, R * 1.06); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.7, 'rgba(' + rgb + ',0.22)'); g.addColorStop(0.86, 'rgba(255,250,240,0.6)'); g.addColorStop(0.9, 'rgba(' + rgb + ',0.3)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 1.06, 0, TAU); ctx.fill(); ctx.restore(); return; }
      /* unda de șoc: coroană zimțată, tăiată cu foarfeca */
      ctx.save(); ctx.globalAlpha *= clamp(a * 1.5, 0, 1); ctx.lineJoin = 'round'; const hx = hexOf(rgb);
      Art.burst(ctx, x, y, R * 1.04, null, 22, R * 0.0015, INK, Math.max(5, R * 0.075)); ctx.strokeStyle = hx; ctx.lineWidth = Math.max(3, R * 0.05); ctx.stroke(); ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = Math.max(1, R * 0.014); ctx.stroke();
      ctx.restore();
    }
    /* fulgerarea de la mijloc: stele suprapuse */
    function pop(x, y, r, a, cols, t) { if (r < 3 || a <= 0.02) return; if (N3()) { const k = clamp(a, 0, 1), c = Art.hex(cols[0]).join(','), m = Art.hex(cols[1]).join(','), r2 = r * 1.5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r2); g.addColorStop(0, 'rgba(255,255,255,' + k + ')'); g.addColorStop(0.18, 'rgba(' + m + ',' + 0.85 * k + ')'); g.addColorStop(0.5, 'rgba(' + c + ',' + 0.3 * k + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r2, 0, TAU); ctx.fill(); ctx.restore(); return; } ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1); cols.forEach((c, i) => Art.burst(ctx, x, y, r * (1 - i * 0.27), c, 13 - i * 2, t * (i % 2 ? 0.3 : -0.2) + i, INK, 2)); ctx.restore(); }

    /* ---------- particule incandescente ---------- */
    const sparks = [];
    function emit(x, y, n, sp, cols, life) {
      for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random()); sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: life * (0.5 + Math.random() * 0.8), c: cols[(Math.random() * cols.length) | 0], w: 1 + Math.random() * 2 }); }
      if (sparks.length > 700) sparks.splice(0, sparks.length - 700);
    }
    function sparksStep(dt) { for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.age += dt; if (p.age > p.life) { sparks.splice(i, 1); continue; } const d = Math.exp(-1.2 * dt); p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; } }
    function sparksDraw() {
      if (!sparks.length) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const p of sparks) { const k = 1 - p.age / p.life; ctx.strokeStyle = 'rgba(' + p.c + ',' + (k * 0.9).toFixed(2) + ')'; ctx.lineWidth = p.w * (0.4 + k); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06); ctx.stroke(); }
      ctx.restore();
    }
    const HOT = ['255,220,150', '255,170,80', '255,110,60', '255,250,220'];

    /* ---------- tab-uri ---------- */
    const rt = api.row('');
    const bLife = api.button(rt, '⭐ Viața unei stele', () => setMode('life'));
    const bTap = api.button(rt, '💥 Atinge cerul', () => setMode('tap'));
    const lifeBox = api.row('');
    const tapBox = api.row('');
    function setMode(m) {
      mode = m;
      bLife.classList.toggle('on', m === 'life'); bTap.classList.toggle('on', m === 'tap');
      lifeBox.style.display = m === 'life' ? '' : 'none';
      tapBox.style.display = m === 'tap' ? '' : 'none';
      if (m === 'life') stageSay(true); else api.say('<b>Alege o explozie</b> și atinge cerul ca s-o declanșezi. Poți atinge de câte ori vrei!', 6000);
      api.layout();
    }

    /* ---------- VIAȚA UNEI STELE ---------- */
    let M = 12, T = 0, playing = true, lastStage = -1, snFired = false;
    const SN = []; for (let i = 0; i < 420; i++) SN.push({ a: Math.random() * 6.283, sp: 0.35 + Math.random() * 0.65, s: 1 + Math.random() * 2.2, h: Math.random() });
    const chips = document.createElement('div'); chips.className = 'mod-chips';
    const mSlider = api.slider(lifeBox, { label: 'Masa stelei', min: 0.5, max: 40, step: 0.1, value: M, fmt: (v) => fmtN(v) + (v < 1.5 ? ' Soare' : ' Sori'), onInput: (v) => { M = v; lastStage = -1; buildChips(); } });
    const tSlider = api.slider(lifeBox, { label: 'Timpul', min: 0, max: 1, step: 0.001, value: 0, fmt: () => '', onInput: (v) => { T = v; playing = false; bPlay.innerHTML = '▶ Pornește'; } });
    const bPlay = api.button(lifeBox, '⏸ Pauză', () => { if (T >= 1) T = 0; playing = !playing; bPlay.innerHTML = playing ? '⏸ Pauză' : '▶ Pornește'; });
    lifeBox.appendChild(chips);
    function cls() { return M < 8 ? 0 : M < 20 ? 1 : 2; }
    function stages() {
      const c = cls(), life = 1e10 * Math.pow(M, -2.5);
      const lt = life >= 1e9 ? fmtN(life / 1e9) + ' miliarde de ani' : life >= 1e6 ? fmtN(life / 1e6) + ' milioane de ani' : fmtN(life / 1e3) + ' mii de ani';
      if (c === 0) return [
        { n: 'Secvența principală', f: 0.40, t: 'Steaua își topește hidrogenul în heliu — așa strălucește. Durează ~' + lt + '. Soarele e la mijlocul acestei etape.' },
        { n: 'Gigantă roșie', f: 0.22, t: 'Hidrogenul din nucleu s-a terminat. Steaua se umflă și se înroșește. Când Soarele va ajunge aici, va înghiți Mercur și Venus.' },
        { n: 'Nebuloasă planetară', f: 0.20, t: 'Steaua își aruncă straturile de afară într-un nor frumos — o „nebuloasă planetară” (n-are legătură cu planetele!).' },
        { n: 'Pitică albă', f: 0.18, t: 'Rămâne nucleul: o pitică albă cât Pământul, dar cu masa unui Soare. O linguriță din ea ar cântări cât un elefant. Se răcește încet, încet.' }];
      return [
        { n: 'Secvența principală', f: 0.38, t: 'O stea mare și albastră: arde combustibilul repede și trăiește doar ~' + lt + '.' },
        { n: 'Supergigantă roșie', f: 0.22, t: 'Topește elemente tot mai grele — heliu, carbon, oxigen… până la fier. Fierul nu mai dă energie, deci nucleul nu mai are cu ce să reziste.' },
        { n: 'SUPERNOVĂ!', f: 0.12, t: 'Nucleul se prăbușește în mai puțin de o secundă, iar steaua explodează! Aproape tot fierul din sângele tău s-a făcut într-o astfel de stea.' },
        c === 1 ? { n: 'Stea neutronică', f: 0.28, t: 'Rămâne o stea neutronică: cât un oraș (20 km), dar o linguriță din ea cântărește cât un munte. Se învârte de zeci de ori pe secundă, ca un far cosmic (pulsar).' }
          : { n: 'Gaură neagră', f: 0.28, t: 'Nucleul e atât de greu încât nimic nu-l mai oprește din prăbușire: se naște o gaură neagră. Nici lumina nu mai scapă din ea!' }];
    }
    function stageAt(t) {
      const st = stages(); let a = 0;
      for (let i = 0; i < st.length; i++) { if (t < a + st[i].f || i === st.length - 1) return { i: i, u: clamp((t - a) / st[i].f, 0, 1), st: st }; a += st[i].f; }
    }
    function buildChips() {
      chips.innerHTML = '';
      stages().forEach((s, i) => { const c = document.createElement('span'); c.className = 'chip'; c.textContent = s.n; c.dataset.i = i; chips.appendChild(c); });
    }
    function stageSay(force) {
      const s = stageAt(T);
      if (!force && s.i === lastStage) return;
      lastStage = s.i;
      chips.childNodes.forEach((c, i) => c.classList.toggle('on', i === s.i));
      api.say('<b>' + s.st[s.i].n + '.</b> ' + s.st[s.i].t);
    }
    buildChips();

    function msName() { return M < 1 ? 'red' : M < 2 ? 'yellow' : M < 8 ? 'white' : 'blue'; }
    const snPal = (h) => h < 0.4 ? '255,190,90' : h < 0.75 ? '255,110,60' : '150,190,255';
    const remPal = (h) => h < 0.4 ? '255,150,90' : h < 0.75 ? '255,90,110' : '130,180,255';
    const pnPal = (h) => h < 0.5 ? '120,240,220' : '255,130,200';

    function drawLife(t) {
      const cx = api.cx, cy = api.cy, U = api.unit, s = stageAt(T), c = cls(), u = s.u;
      const msR = U * (0.10 + 0.05 * Math.log10(1 + M));
      const bigR = U * (c === 0 ? 0.55 : 0.70);
      const wob = 1 + 0.015 * Math.sin(t * 5);
      /* scânteile supernovei pornesc o singură dată */
      if (c > 0 && s.i === 2 && u < 0.25) { if (!snFired) { snFired = true; emit(cx, cy, 60, U * 1.2, HOT.concat(['150,190,255']), 2.2); } }
      else if (s.i < 2) snFired = false;
      ctx.save();
      if (s.i === 0) {
        const r = msR * lerp(1, 1.25, u) * wob, name = msName();
        const late = c === 0 && u > 0.75 ? (u - 0.75) / 0.25 : 0;
        drawStar(cx, cy, r, name, t, { mix: late > 0 ? ['red', late] : null });
      } else if (s.i === 1) {
        const r = lerp(msR * 1.25, bigR, Art.ease.inOut(u)) * wob * (1 + 0.03 * Math.sin(t * 2));
        /* atmosferă umflată, pulsând */
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glow(cx, cy, r * 1.9, '255,90,40', 0.32);
        ctx.restore();
        drawStar(cx, cy, r, 'giant', t, { big: true, mix: u < 0.3 ? [msName(), 1 - u / 0.3] : null });
      } else if (c === 0 && s.i === 2) {
        const R = lerp(0.12, 0.85, Art.ease.out(u)) * U;
        nebula(cx, cy, R, t, 1.5 - 0.5 * u, ['90,220,210', '120,170,255', '255,110,180', '255,80,90'], 1.3);
        /* lobi bipolari */
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.6 * (1 - u * 0.4);
        ctx.globalCompositeOperation = 'source-over'; if (!N3()) for (const sg of [-1, 1]) for (let j = 4; j >= 0; j--) { const sz = R * (0.22 + j * 0.03), py = cy + sg * R * (0.3 + j * 0.13), px = cx + Math.sin(j * 2.1 + sg) * R * 0.08; ctx.drawImage(puff(j % 2 ? '255,120,190' : '200,110,255'), px - sz, py - sz, sz * 2, sz * 2); }
        ctx.globalAlpha = 1;
        ctx.restore();
        filaments(cx, cy, R, SN.slice(0, 160), 0.4 * (1 - u * 0.4), pnPal);
        const shrink = lerp(bigR * 0.25, U * 0.035, Art.ease.out(Math.min(1, u * 1.5)));
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(cx, cy, U * 0.2, '170,210,255', 0.8); ctx.restore();
        drawStar(cx, cy, shrink, 'dwarf', t);
      } else if (c === 0) {
        const na = 1 - u, R = U * 0.85 + u * U * 0.2;
        nebula(cx, cy, R, t, 1.1 * na, ['90,220,210', '120,170,255', '255,110,180', '255,80,90'], 1.3);
        filaments(cx, cy, R, SN.slice(0, 160), 0.3 * na, pnPal);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glow(cx, cy, U * 0.14, u < 0.5 ? '170,210,255' : '255,240,200', 0.75);
        ctx.restore();
        drawStar(cx, cy, U * 0.035, 'dwarf', t, { mix: u > 0.4 ? ['white', (u - 0.4) / 0.6] : null });
      } else if (s.i === 2) {
        const e = 1 - Math.pow(1 - u, 3), R = e * U * 0.95;
        /* nucleul se prăbușește, apoi explodează */
        if (u < 0.05) drawStar(cx, cy, lerp(bigR, U * 0.05, u / 0.05), 'giant', t, { big: true });
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.globalCompositeOperation = 'source-over'; pop(cx, cy, R * 0.5, 1.4 * (1 - u), ['#e8553c', '#f08a2e', '#ffc23d'], t);
        nebula(cx, cy, R * 0.82, t, Math.min(1, u * 3), ['255,150,80', '255,90,110', '130,170,255'], 4.2);
        filaments(cx, cy, R, SN, 0.95 * (1 - u * 0.35), snPal);
        shock(cx, cy, R, 1 - u * 0.8, '255,200,150');
        shock(cx, cy, R * 0.72, 0.5 * (1 - u), '150,190,255');
        const fl = Math.exp(-u * 7);
        pop(cx, cy, U * 0.7 * fl, fl * 1.5, ['#ffc23d', '#fff3c8', '#ffffff'], t);
        ctx.restore();
      } else {
        const R = U * (0.95 + u * 0.25);
        nebula(cx, cy, R, t, 0.85, ['255,140,70', '255,80,110', '120,160,255', '180,110,255'], 4.2);
        filaments(cx, cy, R, SN, 0.55, remPal);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        if (c === 1) {
          /* pulsar: fascicule care se rotesc */
          const a = t * 9, L = U * 0.75;
          for (const sg of [1, -1]) {
            if (N3()) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(a + (sg < 0 ? Math.PI : 0)); ctx.filter = 'none'; for (const [q, o] of [[1.5, 0.3], [0.8, 0.45], [0.3, 0.8]]) { const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(210,230,255,' + o + ')'); g.addColorStop(1, 'rgba(110,160,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, -L * 0.1 * q); ctx.lineTo(L, L * 0.1 * q); ctx.closePath(); ctx.fill(); } ctx.restore(); continue; }
            const ex = cx + Math.cos(a) * L * sg, ey = cy + Math.sin(a) * L * sg, px = -Math.sin(a) * L * 0.12, py = Math.cos(a) * L * 0.12;
            ctx.globalCompositeOperation = 'source-over'; for (const [q, c] of [[1.5, '#6f9fe8'], [0.8, '#fff3c8']]) { ctx.fillStyle = c; ctx.globalAlpha = q > 1 ? 0.75 : 0.95; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex + px * q, ey + py * q); ctx.lineTo(ex - px * q, ey - py * q); ctx.closePath(); ctx.fill(); if (q > 1) { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); } } ctx.globalAlpha = 1;
          }
          glow(cx, cy, U * 0.16, '150,200,255', 0.85);
          ctx.restore();
          if (N3()) { glow(cx, cy, U * 0.1, '230,240,255', 1); ctx.beginPath(); ctx.arc(cx, cy, U * 0.028, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); } else { Art.burst(ctx, cx, cy, U * 0.1, '#6f9fe8', 12, t, INK, 2.2); ctx.beginPath(); ctx.arc(cx, cy, U * 0.066, 0, TAU); ctx.fillStyle = '#eef4ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke(); Art.face(ctx, cx, cy - U * 0.006, U * 0.022, 'wow', INK, 'rgba(244,138,168,0.8)'); }
        } else {
          const r = U * 0.09;
          glow(cx, cy, r * 4, '255,150,60', 0.35);
          ctx.restore();
          diskBH(cx, cy, r, t);
        }
      }
      ctx.restore();
    }
    /* gaură neagră mică cu disc de acreție înclinat */
    function diskBH(x, y, r, t) {
      const ring = (front) => {
        ctx.save(); ctx.beginPath(); ctx.rect(x - r * 5, front ? y : y - r * 5, r * 10, r * 5); ctx.clip(); ctx.translate(x, y); ctx.scale(1, 0.32); ctx.rotate(-t * 0.8);
        [['#5b2f78', 3.6], ['#a8325a', 3.1], ['#e8553c', 2.6], ['#f08a2e', 2.1], ['#ffc23d', 1.65]].forEach(([c, q], i) => { ctx.beginPath(); for (let k = 0; k <= 72; k++) { const a = k / 72 * TAU, d = r * q * (1 + 0.03 * Math.sin(a * 12 + i)); ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath(); ctx.moveTo(r * 1.25, 0); ctx.arc(0, 0, r * 1.25, 0, TAU, true); ctx.fillStyle = c; ctx.fill('evenodd'); });
        ctx.restore();
      };
      ring(false);
      ctx.fillStyle = '#ffc23d'; ctx.beginPath(); ctx.arc(x, y, r * 1.3, Math.PI, TAU); ctx.fill(); ctx.fillStyle = '#0b0718'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); Art.face(ctx, x, y - r * 0.3, r * 0.3, 'smile', '#fff3d6');
      ctx.save();
      ctx.strokeStyle = 'rgba(255,225,180,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 1.05, 0, TAU); ctx.stroke();
      
      ctx.restore();
      ring(true);
    }

    /* ---------- ATINGE CERUL ---------- */
    const TYPES = {
      sn: { name: '💥 Supernovă', fact: '<b>Supernovă.</b> Poate străluci cât o galaxie întreagă, săptămâni la rând. Calciul din oasele tale s-a făcut în stele și a fost împrăștiat de astfel de explozii.', dur: 5 },
      nova: { name: '🌟 Novă', fact: '<b>Novă.</b> O pitică albă fură gaz de la o stea vecină; gazul se aprinde într-o explozie, dar steaua rămâne întreagă — și poate izbucni din nou!', dur: 4 },
      kilo: { name: '🔶 Kilonovă', fact: '<b>Kilonovă.</b> Două stele neutronice se ciocnesc. Așa se fac aurul și platina din bijuterii: fiecare inel de aur e un rest de ciocnire cosmică!', dur: 6 },
      grb: { name: '⚡ Rafală gamma', fact: '<b>Rafală de raze gamma.</b> Cea mai puternică explozie după Big Bang: în câteva secunde eliberează cât Soarele în toată viața lui. Energia iese în două jeturi înguste.', dur: 4 }
    };
    let type = 'sn', shown = {}, booms = [], count = 0;
    const typeBtns = {};
    for (const k in TYPES) typeBtns[k] = api.button(tapBox, TYPES[k].name, () => { type = k; for (const j in typeBtns) typeBtns[j].classList.toggle('on', j === k); api.say(TYPES[k].fact, 8000); });
    typeBtns.sn.classList.add('on');
    api.button(tapBox, '🧹 Curăță', () => { booms = []; sparks.length = 0; });
    function boom(x, y) {
      const T0 = TYPES[type], b = { x: x, y: y, type: type, age: 0, dur: T0.dur, p: [], ang: Math.random() * 6.283, seed: Math.random() * 20, fired: false };
      const n = type === 'grb' ? 0 : 170;
      for (let i = 0; i < n; i++) b.p.push({ a: Math.random() * 6.283, sp: 0.35 + Math.random() * 0.65, s: 1 + Math.random() * 2.4, h: Math.random() });
      booms.push(b); if (booms.length > 8) booms.shift();
      count++;
      const U = api.unit;
      if (type === 'sn') emit(x, y, 30, U * 1.0, HOT, 1.8);
      if (!shown[type]) { shown[type] = 1; api.say(T0.fact, 9000); }
    }
    function drawBoom(b, t) {
      const u = b.age / b.dur, U = api.unit, e = 1 - Math.pow(1 - clamp(u, 0, 1), 3), fade = 1 - clamp(u, 0, 1);
      if (b.type === 'sn') {
        const R = e * U * 0.7;
        nebula(b.x, b.y, R * 0.95, t, Math.min(1, fade * 1.6) * 0.8, ['255,150,80', '255,90,110', '130,170,255'], b.seed);
        filaments(b.x, b.y, R, b.p, 0.95 * fade, snPal);
        shock(b.x, b.y, R, fade, '255,210,160');
        pop(b.x, b.y, R * 0.42, fade * 1.5, ['#e8553c', '#ffc23d', '#fff8e6'], t);
      } else if (b.type === 'nova') {
        const R = e * U * 0.38;
        /* steaua vecină și fluxul de gaz spre pitica albă */
        const ox = b.x + Math.cos(b.ang) * U * 0.16, oy = b.y + Math.sin(b.ang) * U * 0.16;
        const show = Math.min(1, (1 - u) * 3);
        ctx.save(); ctx.globalAlpha = show; Art.star(ctx, ox, oy, U * 0.05, t, ['#ff9a5a', '#f07a3c', '#e8553c', '#a8325a'], { len: 0.5, face: !Art.REAL }); ctx.restore();
        ctx.strokeStyle = 'rgba(255,150,100,' + (0.5 * show).toFixed(2) + ')'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo((ox + b.x) / 2 - Math.sin(b.ang) * U * 0.06, (oy + b.y) / 2 + Math.cos(b.ang) * U * 0.06, b.x, b.y); ctx.stroke();
        shock(b.x, b.y, R, fade, '255,150,200');
        filaments(b.x, b.y, R * 1.05, b.p, 0.8 * fade, (h) => h < 0.5 ? '255,150,200' : '255,240,220');
        pop(b.x, b.y, U * 0.2 * (0.3 + Math.sin(u * 3.14)), 1.6 * Math.sin(Math.min(1, u * 1.1) * 3.14), ['#f48aa8', '#ffd1dd', '#ffffff'], t);
        ctx.save(); ctx.globalAlpha = show; ctx.fillStyle = '#eef4ff'; ctx.beginPath(); ctx.arc(b.x, b.y, U * 0.026, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Art.REAL ? 0.01 : 1.8; ctx.stroke(); if (!Art.REAL) Art.face(ctx, b.x, b.y, U * 0.009, u < 0.5 ? 'wow' : 'smile', INK); ctx.restore();
      } else if (b.type === 'kilo') {
        if (u < 0.22) {
          const k = u / 0.22, a = b.ang + k * k * 18;
          for (let q = 0; q < 10; q++) {
            const kk = Math.max(0, k - q * 0.012), aa = b.ang + kk * kk * 18, dd = (1 - kk) * U * 0.2 + 3;
            for (const sg of [1, -1]) glow(b.x + Math.cos(aa) * dd * sg, b.y + Math.sin(aa) * dd * sg, 10 - q * 0.7, '150,200,255', 0.5 - q * 0.045);
          }
          const d = (1 - k) * U * 0.2 + 3;
          for (const sg of [1, -1]) { const X = b.x + Math.cos(a) * d * sg, Y = b.y + Math.sin(a) * d * sg, q = U * 0.036; ctx.fillStyle = sg > 0 ? '#bcd8ff' : '#ffe3a0'; ctx.beginPath(); ctx.arc(X, Y, q, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; if (!Art.REAL) ctx.stroke(); if (!Art.REAL) Art.face(ctx, X, Y, q * 0.36, 'wow', INK); }
        } else {
          if (!b.fired) { b.fired = true; emit(b.x, b.y, 30, U * 0.8, ['255,215,90', '255,190,60', '140,180,255'], 2.4); }
          const w = (u - 0.22) / 0.78, R = (1 - Math.pow(1 - w, 3)) * U * 0.6, f = 1 - w;
          nebula(b.x, b.y, R, t, 0.9 * f, ['255,200,80', '255,150,60', '120,160,255'], b.seed);
          filaments(b.x, b.y, R, b.p, 0.95 * f, (h) => h < 0.55 ? '255,205,70' : '120,170,255', 0.8);
          shock(b.x, b.y, R * 1.05, f, '255,220,140');
          pop(b.x, b.y, R * 0.45, f * 1.5, ['#f08a2e', '#ffc23d', '#fff8e6'], t);
        }
      } else {
        const L = e * U * 1.6, w = (U * 0.05) * fade + 2;
        for (const s of [-1, 1]) {
          const ca = Math.cos(b.ang) * s, sa = Math.sin(b.ang) * s, x2 = b.x + ca * L, y2 = b.y + sa * L;
          if (N3()) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(b.x, b.y); ctx.rotate(b.ang + (s < 0 ? Math.PI : 0)); for (const [q, c, o] of [[2.6, '140,95,230', 0.35], [1.3, '110,165,255', 0.55], [0.45, '255,252,240', 0.95]]) { const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(' + c + ',' + o * fade + ')'); g.addColorStop(0.7, 'rgba(' + c + ',' + o * 0.6 * fade + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, -w * q); ctx.lineTo(L, w * q); ctx.closePath(); ctx.fill(); } ctx.restore(); continue; }
          ctx.save(); ctx.globalAlpha = Math.min(1, fade * 1.5); for (const [q, c] of [[2.6, '#8a5fc0'], [1.6, '#6f9fe8'], [0.7, '#fff8e6']]) { ctx.beginPath(); ctx.moveTo(b.x, b.y); for (let i = 1; i <= 12; i++) { const m = i / 12, h = w * q * m + (i % 2 ? w * 0.35 : 0); ctx.lineTo(b.x + ca * L * m - sa * h, b.y + sa * L * m + ca * h); } for (let i = 12; i >= 1; i--) { const m = i / 12, h = w * q * m + (i % 2 ? w * 0.35 : 0); ctx.lineTo(b.x + ca * L * m + sa * h, b.y + sa * L * m - ca * h); } ctx.closePath(); ctx.fillStyle = c; ctx.fill(); if (q > 2) { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); } } ctx.restore();
        }
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang + Math.PI / 2); ctx.scale(1, 0.3);
        ctx.strokeStyle = 'rgba(255,190,120,' + (0.7 * fade).toFixed(2) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, U * 0.05, 0, TAU); ctx.stroke(); ctx.restore();
        pop(b.x, b.y, U * 0.16 * (0.5 + 0.5 * fade), fade * 1.6, ['#8a5fc0', '#bcd8ff', '#ffffff'], t);
      }
    }
    api.pointer({ down: (x, y) => { if (mode === 'tap') boom(x, y); } });

    setMode('life'); stageSay(true);

    function frame(dt, t) {
      if (mode === 'life' && playing) {
        T = Math.min(1, T + dt / 32);
        tSlider.set(T);
        if (T >= 1) { playing = false; bPlay.innerHTML = '↺ Reia'; }
      }
      sparksStep(dt);
      bg();
      if (mode === 'life') { stageSay(false); drawLife(t); sparksDraw(); }
      else {
        for (const b of booms) { b.age += dt; drawBoom(b, t); }
        ctx.globalCompositeOperation = 'source-over';
        sparksDraw();
        booms = booms.filter((b) => b.age < b.dur);
        const fz = Art.labelSize(api.unit);
        Art.label(ctx, 'Explozii: ' + count, api.freeW - 14, 80, { size: fz, bg: Art.LABEL_BG, align: 'right', color: '#ffd9a8' });
        if (!count) Art.text(ctx, 'Atinge cerul!', api.cx, api.cy, { size: Art.fs(api.unit, 0.06, 18), color: 'rgba(235,240,255,0.8)', halo: false });
      }
    }
    return { frame: frame };
  }
});
