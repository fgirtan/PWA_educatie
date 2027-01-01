/* Modul: Creierul — ilustrație anatomică (vedere laterală, stil atlas) */
(function () {
  const A = window.Art, C = A.C, TAU = A.TAU;
  const clamp = A.clamp, lerp = A.lerp;

  /* contururi în coordonate normalizate ale elipsei creierului (nx, ny ∈ [-1, 1]); fața e în stânga */
  const OUTLINE = [[-0.97, -0.05], [-0.92, -0.52], [-0.62, -0.88], [-0.15, -1.0], [0.35, -0.94], [0.76, -0.66], [0.97, -0.22], [0.98, 0.18], [0.86, 0.48], [0.6, 0.6], [0.3, 0.6], [0.08, 0.72], [-0.2, 0.84], [-0.46, 0.8], [-0.62, 0.56], [-0.64, 0.36], [-0.8, 0.38], [-0.95, 0.24]];
  const CS = [[-0.04, -1.05], [-0.1, -0.7], [-0.07, -0.42], [-0.18, -0.12], [-0.2, 0.18]];       // șanțul central
  const LS = [[-0.66, 0.33], [-0.4, 0.22], [-0.2, 0.18], [0.1, 0.12], [0.5, 0.08]];               // șanțul lateral (Sylvius)
  const PO = [[0.52, -1.05], [0.48, -0.55], [0.54, -0.05], [0.5, 0.5], [0.5, 0.9]];               // granița parieto-occipitală

  /* căi de-a lungul circumvoluțiunilor (pentru semnale), în coordonate normalizate — nu depind de mărime,
     deci rămân valabile și când textura vine din cache */
  let PATHS = [];

  defineModule({
    id: 'brain', title: 'Creierul', sub: 'Zone, reflexe și memorie',
    start: function (api) {
      let ctx = api.ctx; const G = api.scena('creier-app');
      let mode = 'zones', sel = null, selT = 0;
      const bs = {};
      const rm = api.row('');
      [['zones', '🧠 Zonele'], ['reflex', '⚡ Reflexe'], ['memory', '🎵 Memorie']].forEach(([k, t]) => { bs[k] = api.button(rm, t, () => setMode(k)); });
      const info = document.createElement('div'); info.className = 'mod-readout'; rm.appendChild(info);
      const REG = {
        frontal: { n: 'Lobul frontal', c: '#e8683a', t: 'Gândire, planificare, hotărâri și personalitate. Controlează și mișcările voluntare (să ridici mâna).' },
        parietal: { n: 'Lobul parietal', c: '#e8c33a', t: 'Primește atingerea, temperatura și durerea; te ajută să știi unde ești în spațiu.' },
        occipital: { n: 'Lobul occipital', c: '#4a8be8', t: 'Văzul! Nu vezi cu ochii, ci cu creierul: ochii doar trimit imaginea aici, în partea din spate a capului.' },
        temporal: { n: 'Lobul temporal', c: '#6acb7a', t: 'Auzul, limbajul și amintirile. Aici se păstrează și melodiile pe care le știi.' },
        cerebel: { n: 'Cerebelul', c: '#b46ae8', t: 'Echilibru și coordonare. Datorită lui poți merge pe bicicletă fără să te gândești la fiecare mișcare.' },
        stem: { n: 'Trunchiul cerebral', c: '#9a9aa8', t: 'Ține în viață corpul fără să te gândești: respirația, bătăile inimii, somnul. Face legătura cu măduva spinării.' }
      };
      function regionAt(nx, ny) {                       // în coordonate normalizate ale elipsei
        if (nx * nx + ny * ny > 1) return null;
        if (nx < -0.15 && ny < 0.15) return 'frontal';
        if (ny >= 0.15 && nx < 0.55) return 'temporal';
        if (nx >= 0.5) return 'occipital';
        return 'parietal';
      }
      const MSG = { zones: '86 de miliarde de neuroni lucrează în creierul tău — ~20% din energia corpului! Atinge o zonă ca să afli ce face.', reflex: 'Cât de repede reacționezi? Așteaptă ca ecranul să devină <b>verde</b>, apoi atinge cât poți de repede. Semnalul merge prin nervi cu ~100 m/s (360 km/h)!', memory: 'Joc de memorie: urmărește ordinea în care se aprind culorile, apoi repet-o. Cât de lungă poți ține minte?' };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); api.say(MSG[m], 12000); if (m === 'reflex') { rf = { s: 'idle', best: rf.best, ms: 0 }; } if (m === 'memory') { mem = { seq: [], show: 0, idx: 0, state: 'idle', flash: -1, flashT: 0, score: 0, best: mem.best, pos: 0 }; } api.layout(); }
      /* reflex */
      let rf = { s: 'idle', best: 0, ms: 0, t0: 0, delay: 0 };
      /* memorie */
      let mem = { seq: [], idx: 0, state: 'idle', flash: -1, flashT: 0, score: 0, best: 0, pos: 0 };
      const PADC = ['#e8453a', '#3ac55a', '#3a7be8', '#e8c53a'], PADN = ['roșu', 'verde', 'albastru', 'galben'];
      const padLit = [0, 0, 0, 0];
      function memNext() { mem.seq.push(Math.floor(Math.random() * 4)); mem.state = 'show'; mem.pos = 0; mem.flashT = -0.6; mem.flash = -1; }
      function padRect(i) { const U = api.unit, s = Math.min(U * 0.84, api.freeW * 0.42), gx = s * 0.08; const x0 = api.cx - s - gx / 2, y0 = api.cy - s - gx / 2; return { x: x0 + (i % 2) * (s + gx), y: y0 + Math.floor(i / 2) * (s + gx), s: s }; }
      api.pointer({
        down: (x, y) => {
          if (mode === 'zones' && G.ok) {
            const h = G.ctl.atinge(G.raza(x, y)), prev = sel; if (!h) return;
            if (h.part === 'cerebellum') sel = 'cerebel'; else if (h.part === 'brainstem' || h.part === 'spinal_cord') sel = 'stem';
            else if (h.part === 'brain') { const a = -(h.p.z + 0.021) / 0.09, b = -(h.p.y - 1.622) / 0.086; sel = a < -0.15 && b < 0.15 ? 'frontal' : b >= 0.15 && a < 0.55 ? 'temporal' : a >= 0.5 ? 'occipital' : 'parietal'; }
            if (sel !== prev) selT = 0;
            if (sel) api.say('<b>' + REG[sel].n + '.</b> ' + REG[sel].t, 14000);
          } else if (mode === 'zones') {
            const U = api.unit, nx = (x - api.cx) / (U * 0.95), ny = (y - (api.cy - U * 0.08)) / (U * 0.66);
            const prev = sel;
            if (Math.hypot((x - (api.cx + U * 0.5)), (y - (api.cy + U * 0.62))) < U * 0.22) sel = 'cerebel';
            else if (Math.abs(x - (api.cx + U * 0.12)) < U * 0.08 && y > api.cy + U * 0.45 && y < api.cy + U * 0.9) sel = 'stem';
            else sel = regionAt(nx, ny);
            if (sel !== prev) selT = 0;
            if (sel) api.say('<b>' + REG[sel].n + '.</b> ' + REG[sel].t, 14000);
          } else if (mode === 'reflex') {
            if (rf.s === 'idle' || rf.s === 'result' || rf.s === 'early') { rf.s = 'wait'; rf.delay = 1.5 + Math.random() * 2.8; rf.w = 0; }
            else if (rf.s === 'wait') { rf.s = 'early'; }
            else if (rf.s === 'go') { rf.ms = performance.now() - rf.t0; rf.s = 'result'; if (!rf.best || rf.ms < rf.best) rf.best = rf.ms; api.say(rf.ms < 200 ? '🚀 <b>' + Math.round(rf.ms) + ' ms</b> — foarte rapid!' : rf.ms < 300 ? '✅ <b>' + Math.round(rf.ms) + ' ms</b> — un timp bun. Media oamenilor e ~250 ms.' : '<b>' + Math.round(rf.ms) + ' ms</b>. Încearcă din nou — oboseala îți încetinește reflexele!', 7000); }
          } else {
            if (mem.state === 'idle' || mem.state === 'over') { mem = { seq: [], idx: 0, state: 'idle', flash: -1, flashT: 0, score: 0, best: mem.best, pos: 0 }; memNext(); return; }
            if (mem.state === 'input') for (let i = 0; i < 4; i++) { const r = padRect(i); if (x >= r.x && x <= r.x + r.s && y >= r.y && y <= r.y + r.s) { mem.flash = i; mem.flashT = 0.25; if (mem.seq[mem.idx] === i) { mem.idx++; if (mem.idx >= mem.seq.length) { mem.score = mem.seq.length; mem.best = Math.max(mem.best, mem.score); mem.idx = 0; mem.state = 'wait2'; mem.flashT = 0.7; } } else { mem.state = 'over'; api.say('😮 Ai greșit la pasul ' + (mem.idx + 1) + '! Ai ținut minte <b>' + mem.score + '</b> culori. Apasă pe ecran pentru o rundă nouă.', 8000); } return; } }
          }
        }
      });

      /* ---------- desenul creierului (pre-randat o dată pe mărime) ---------- */
      function brainOutline(c, bx, by, rx, ry) { c.beginPath(); A.smoothPath(c, OUTLINE.map((p) => [bx + p[0] * rx, by + p[1] * ry]), true); }
      function brainTexture(U) {
        const dpr = api.DPR || window.devicePixelRatio || 1;
        const rx = U * 0.95, ry = U * 0.66, pad = 12;
        const w = rx * 2 + pad * 2, h = ry + U * 0.08 + U * 0.95 + pad * 2;   // de sus până la capătul trunchiului
        const bx = rx + pad, by = ry + pad;                                   // centrul emisferei în textură
        const tex = A.cached('brain-tex-' + Math.round(U) + '-' + dpr, w * dpr, h * dpr, (c) => {
          c.scale(dpr, dpr); c.lineCap = 'round'; c.lineJoin = 'round';
          const oy = by + U * 0.08;                                          // = api.cy în textură
          const INK = '#4a2c3a', lw = Math.max(2, U * 0.014), XX = (n) => bx + n * rx, YY = (n) => by + n * ry;
          /* trunchiul: tulpină albastră, cu inele */
          A.cut(c, [[bx + U * 0.0, oy + U * 0.4], [bx + U * 0.03, oy + U * 0.66], [bx + U * 0.07, oy + U * 0.94], [bx + U * 0.18, oy + U * 0.94], [bx + U * 0.2, oy + U * 0.66], [bx + U * 0.25, oy + U * 0.4]], '#8fa9d8', { t: 0.3, line: INK, lw: lw });
          c.strokeStyle = INK; c.lineWidth = lw * 0.6; for (let i = 0; i < 3; i++) { const yy = oy + U * (0.6 + i * 0.1); c.beginPath(); c.moveTo(bx + U * 0.05, yy); c.quadraticCurveTo(bx + U * 0.12, yy + U * 0.03, bx + U * 0.18, yy); c.stroke(); }
          /* cerebelul: ghem mov, cu falduri */
          const ex = bx + U * 0.5, ey = oy + U * 0.58, erx = U * 0.32, ery = U * 0.24, CE = (q) => q.ellipse(ex, ey, erx, ery, -0.08, 0, TAU);
          A.cut(c, CE, '#b98ae0', { box: [ex - erx, ey - ery, ex + erx * 0.6, ey + ery] }); c.save(); c.beginPath(); CE(c); c.clip(); c.strokeStyle = INK; c.lineWidth = lw * 0.6; for (let i = 1; i < 7; i++) { const yy = ey - ery + i * ery * 2 / 7; c.beginPath(); c.moveTo(ex - erx * 1.05, yy + ery * 0.2); c.quadraticCurveTo(ex, yy - ery * 0.35, ex + erx * 1.05, yy + ery * 0.15); c.stroke(); } c.restore(); c.beginPath(); CE(c); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
          /* cei patru lobi, fiecare din altă hârtie */
          c.save(); brainOutline(c, bx, by, rx, ry); c.clip();
          const keep = (id, col) => { A.cut(c, (q) => lobeOn(q, id, XX, YY), col, { box: [bx - rx, by - ry, bx + rx * 0.4, by + ry], dark: 0.34 }); };
          for (const [id, col] of [['parietal', '#ffcf5a'], ['frontal', '#f58a62'], ['temporal', '#8ccf84'], ['occipital', '#7fb4ee']]) keep(id, col);
          /* faldurile: cărări șerpuite, groase, care nu trec dintr-un lob în altul */
          PATHS = []; c.lineCap = 'round';
          for (const [R, n, w, off] of [[0.27, 3, 0.07, 0.4], [0.55, 6, 0.085, 0.1], [0.82, 9, 0.075, 0.5]]) for (let i = 0; i < n; i++) { let pts = [], id = null; const done = () => { if (pts.length > 9) { c.beginPath(); A.smoothPath(c, pts.map((q) => [XX(q[0]), YY(q[1])]), false); c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.stroke(); PATHS.push(pts); } pts = []; }; const da = TAU / n; for (let k = 0; k <= 30; k++) { const u = k / 30, a = off + (i + u * 0.84) * da + Math.sin(u * TAU * 2) * 0.05 / R, r = R + Math.sin(u * TAU * 2 + i * 2.1) * w, nx = Math.cos(a) * r, ny = Math.sin(a) * r, d = regionAt(nx, ny); if (id !== null && d !== id) done(); id = d; pts.push([nx, ny]); } done(); }
          for (const L of [CS, LS, PO.slice(0, 4)]) { c.beginPath(); A.smoothPath(c, L.map((q) => [XX(q[0]), YY(q[1])]), false); c.strokeStyle = INK; c.lineWidth = lw * 1.5; c.stroke(); }
          c.restore(); brainOutline(c, bx, by, rx, ry); c.strokeStyle = INK; c.lineWidth = lw * 1.2; c.lineJoin = 'round'; c.stroke();
        });
        return { tex: tex, w: w, h: h, bx: bx, by: by, rx: rx, ry: ry };
      }
      /* zonele colorate, ușor transparente, peste textură */
      function lobePath(id, X, Y) { ctx.beginPath(); lobeOn(ctx, id, X, Y); }
      function lobeOn(ctx, id, X, Y) {
        if (id === 'frontal') { ctx.moveTo(X(-1.2), Y(-1.2)); for (const p of CS) ctx.lineTo(X(p[0]), Y(p[1])); for (let i = 2; i >= 0; i--) ctx.lineTo(X(LS[i][0]), Y(LS[i][1])); ctx.lineTo(X(-0.7), Y(0.6)); ctx.lineTo(X(-1.2), Y(0.6)); }
        else if (id === 'temporal') { ctx.moveTo(X(-0.7), Y(0.6)); for (const p of LS) ctx.lineTo(X(p[0]), Y(p[1])); ctx.lineTo(X(0.54), Y(0.08)); ctx.lineTo(X(0.5), Y(1.2)); ctx.lineTo(X(-0.7), Y(1.2)); }
        else if (id === 'occipital') { ctx.moveTo(X(PO[0][0]), Y(PO[0][1])); for (const p of PO) ctx.lineTo(X(p[0]), Y(p[1])); ctx.lineTo(X(1.2), Y(1.2)); ctx.lineTo(X(1.2), Y(-1.2)); }
        else { ctx.rect(X(-1.2), Y(-1.2), X(1.2) - X(-1.2), Y(1.2) - Y(-1.2)); }
        ctx.closePath();
      }

      setMode('zones');
      function frame(dt, t) {
        selT += dt;
        const U = api.unit, cx = api.cx, cy = api.cy;
        const pk = U * 9.6, by3 = cy - U * 0.1, H3 = Math.min(U * 1.34, api.freeW * 1.1);
        if (mode === 'memory') for (let i = 0; i < 4; i++) padLit[i] = A.damp(padLit[i], mem.flash === i ? 1 : 0, mem.flash === i ? 30 : 10, dt);
        const d3 = G.desen(dt, (c) => {
          if (mode !== 'zones') { const S = (i) => { const r = padRect(i); return [(r.x + r.s / 2 - cx) / U, (cy - r.y - r.s / 2) / U, r.s / U, padLit[i]]; };
            c.stare({ mod: mode, sem: [0, (U * 0.94 - H3 / 2) / U, H3 / U], lum: rf.s === 'wait' ? 0 : rf.s === 'early' ? 1 : rf.s === 'go' || rf.s === 'result' ? 2 : -1, pad: [0, 1, 2, 3].map(S) }); return { pas: 0, plan: { k: U, x0: cx, y0: cy, d: 6 } }; }
          const ix = ['frontal', 'parietal', 'occipital', 'temporal'].indexOf(sel), gl = sel === 'cerebel' || sel === 'stem';
          c.stare({ mod: 'zones', show: { creier: 'brain|cerebellum|brainstem|spinal_cord', piele: 'ghost' }, reg: ix >= 0 ? ix : gl ? 9 : -1, hi: sel === 'cerebel' ? 'cerebellum' : sel === 'stem' ? 'brainstem|spinal_cord' : '', dim: gl ? 0.45 : 0, rot: -Math.PI / 2 + 0.16 + Math.sin(t * 0.3) * 0.1 });
          return { pas: 0, plan: { k: pk, x0: cx, y0: by3 + 1.622 * pk, d: 0.9 } };
        });
        if (d3 && !G.ok) return;
        if (d3) ctx = api.gol;
        A.scene(ctx, api.W, api.H, 'body');
        if (mode === 'zones') {
          const by = cy - U * 0.08, rx = U * 0.95, ry = U * 0.66;
          const X = (nx) => cx + nx * rx, Y = (ny) => by + ny * ry;
          const T = brainTexture(U);
          A.groundShadow(ctx, cx + U * 0.1, cy + U * 0.95, U * 0.5, U * 0.05, 0.35);
          ctx.drawImage(T.tex, cx - T.bx, by - T.by, T.w, T.h);
          /* colorarea lobilor (subtilă; lobul atins devine mai intens) */
          const k = A.ease.out(clamp(selT / 0.4, 0, 1));
          ctx.save(); ctx.beginPath(); A.smoothPath(ctx, OUTLINE.map((p) => [X(p[0]), Y(p[1])]), true); ctx.clip();
          if (sel) { ctx.fillStyle = 'rgba(240,232,246,' + 0.6 * k + ')'; if (sel === 'parietal') for (const id of ['frontal', 'temporal', 'occipital']) { lobePath(id, X, Y); ctx.fill(); } else { ctx.beginPath(); ctx.rect(X(-1.3), Y(-1.3), X(1.3) - X(-1.3), Y(1.3) - Y(-1.3)); if (REG[sel] && sel !== 'cerebel' && sel !== 'stem') lobeOn(ctx, sel, X, Y); ctx.fill('evenodd'); } }
          ctx.restore();
          /* cerebel și trunchi: aceeași regulă */
          ctx.save(); ctx.beginPath(); ctx.ellipse(cx + U * 0.5, cy + U * 0.58, U * 0.32, U * 0.24, -0.08, 0, TAU);
          ctx.fillStyle = 'rgba(240,232,246,' + (sel && sel !== 'cerebel' ? 0.5 * k : 0) + ')'; ctx.fill();
          ctx.beginPath(); ctx.moveTo(cx + U * 0.02, cy + U * 0.42); ctx.bezierCurveTo(cx, cy + U * 0.62, cx + U * 0.07, cy + U * 0.8, cx + U * 0.08, cy + U * 0.94); ctx.lineTo(cx + U * 0.17, cy + U * 0.94); ctx.bezierCurveTo(cx + U * 0.17, cy + U * 0.78, cx + U * 0.22, cy + U * 0.6, cx + U * 0.22, cy + U * 0.45); ctx.closePath();
          ctx.fillStyle = 'rgba(240,232,246,' + (sel && sel !== 'stem' ? 0.5 * k : 0) + ')'; ctx.fill();
          ctx.restore();
          /* semnale nervoase: câteva impulsuri care parcurg girusurile zonei atinse */
          if (sel && PATHS.length) {
            const list = PATHS.filter((pp) => { const m = pp[Math.floor(pp.length / 2)]; return sel === 'cerebel' || sel === 'stem' ? false : regionAt(m[0], m[1]) === sel; }).slice(0, 10);
            ctx.save();
            list.forEach((pp, i) => {
              const u = ((t * 0.45 + i * 0.37) % 1), f = u * (pp.length - 1), j = Math.floor(f), q = f - j, a = pp[j], b = pp[Math.min(pp.length - 1, j + 1)];
              const px = X(lerp(a[0], b[0], q)), py = Y(lerp(a[1], b[1], q)), al = Math.sin(Math.PI * u);
              ctx.globalAlpha = al; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = A.shade(REG[sel].c, -0.4); ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.arc(px, py, Math.max(2.5, U * 0.012), 0, TAU); ctx.fill(); ctx.stroke();
            });
            ctx.restore();
          }
          ctx = api.ctx;
          /* etichete */
          const fsz = A.labelSize(U);
          const lab = (id, s, x, y) => A.label(ctx, s, x, y, { size: fsz, bg: A.LABEL_BG, border: sel === id ? A.rgba(REG[id].c, 0.9) : 'rgba(255,255,255,0.15)' });
          if (d3) { const L = { frontal: ['frontal', 0.045, 1.655, 0.045], parietal: ['parietal', 0.045, 1.69, -0.045], occipital: ['occipital', 0.035, 1.635, -0.093], temporal: ['temporal', 0.06, 1.595, 0.0], cerebel: ['cerebel', 0.04, 1.565, -0.065], stem: ['trunchi', 0.005, 1.545, -0.035] }; for (const id in L) { const p = G.pj(G.ctl.punct({ clone: () => new G3.T.Vector3(L[id][1], L[id][2], L[id][3]) })); lab(id, L[id][0], p[0], p[1]); } } else { lab('frontal', 'frontal', cx - rx * 0.6, by - ry * 0.25); lab('parietal', 'parietal', cx + rx * 0.15, by - ry * 0.45); lab('occipital', 'occipital', cx + rx * 0.76, by); lab('temporal', 'temporal', cx - rx * 0.1, by + ry * 0.55); lab('cerebel', 'cerebel', cx + U * 0.5, cy + U * 0.64); lab('stem', 'trunchi', cx + U * 0.12, cy + U * 0.95); }
          A.arrow(ctx, Math.max(46, cx - rx * 0.78), by - ry - 6, Math.max(10, cx - rx - 4), by - ry - 6, { color: 'rgba(255,255,255,0.75)', width: 2 });
          A.text(ctx, 'față', Math.max(52, cx - rx * 0.72), by - ry - 6, { size: A.fs(U, 0.038, 12), align: 'left', halo: false, color: 'rgba(255,255,255,0.85)' });
          info.innerHTML = sel ? '<b>' + REG[sel].n + '</b>' : 'Atinge o zonă a creierului.';
        } else if (mode === 'reflex') {
          if (rf.s === 'wait') { rf.w = (rf.w || 0) + dt; if (rf.w > rf.delay) { rf.s = 'go'; rf.t0 = performance.now(); } }   // așteptarea urmează timpul modulului (pauză/încetinire); reacția se măsoară în timp real
          /* semaforul: roșu = așteaptă, verde = atinge */
          const H0 = Math.min(U * 1.34, api.freeW * 1.1), W0 = H0 * 0.42, X0 = cx - W0 / 2, Y0 = cy - U * 0.94, lr = H0 * 0.125, now = rf.s;
          ctx.fillStyle = '#39443f'; ctx.fillRect(cx - W0 * 0.1, Y0 + H0 * 0.9, W0 * 0.2, api.H); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(cx - W0 * 0.1, Y0 + H0 * 0.9, W0 * 0.05, api.H);
          A.roundRectPath(ctx, X0 - 8, Y0 - 8, W0 + 16, H0 + 16, W0 * 0.2); ctx.fillStyle = '#f6f2e0'; ctx.fill(); ctx.strokeStyle = '#1d332d'; ctx.lineWidth = 2; ctx.stroke();
          A.roundRectPath(ctx, X0, Y0, W0, H0, W0 * 0.16); A.volumeFill(ctx, X0, 0, X0 + W0, 0, '#2c4a42', { hi: 0.14, lo: 0.2 });
          const eyes = (x, y, r, k) => { ctx.fillStyle = '#1d1420'; ctx.strokeStyle = '#1d1420'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round'; for (const q of [-1, 1]) { ctx.beginPath(); if (k === 'sleep') { ctx.arc(x + q * r * 0.36, y - r * 0.12, r * 0.14, 0.2, Math.PI - 0.2); ctx.stroke(); } else { ctx.arc(x + q * r * 0.36, y - r * 0.14, r * (k === 'go' ? 0.14 : 0.1), 0, 7); ctx.fill(); } } ctx.beginPath(); if (k === 'go') { ctx.arc(x, y + r * 0.12, r * 0.4, 0.1, Math.PI - 0.1); ctx.fill(); } else if (k === 'early') { ctx.arc(x, y + r * 0.44, r * 0.2, 0, 7); ctx.stroke(); } else { ctx.moveTo(x - r * 0.2, y + r * 0.3); ctx.lineTo(x + r * 0.2, y + r * 0.3); ctx.stroke(); } };
          [['#e2352f', now === 'wait', 'wait'], ['#f2a922', now === 'early', 'early'], ['#35b558', now === 'go' || now === 'result', 'go']].forEach(([c, on, k], i) => { const y = Y0 + H0 * (0.19 + i * 0.31); ctx.beginPath(); ctx.arc(cx, y, lr * 1.14, 0, 7); ctx.fillStyle = '#16241f'; ctx.fill(); if (on) A.glow(ctx, cx, y, lr * 2.2, c, 0.55); ctx.beginPath(); ctx.arc(cx, y, lr, 0, 7); ctx.fillStyle = on ? c : A.mix(c, '#22302b', 0.72); ctx.fill(); A.grainFill(ctx, cx - lr, y - lr, cx + lr, y + lr, { dark: 0.3, light: on ? 0.3 : 0.06 }); if (on) eyes(cx, y, lr, k); ctx.beginPath(); ctx.arc(cx, y, lr * 1.16, Math.PI * 1.06, Math.PI * 1.94); ctx.strokeStyle = '#1c302a'; ctx.lineWidth = lr * 0.26; ctx.stroke(); });
          ctx = api.ctx;
          const txt = { idle: 'Atinge ca să începi', wait: 'Așteaptă verdele…', go: 'ACUM! Atinge!', early: 'Prea devreme!', result: Math.round(rf.ms) + ' ms' }[rf.s], big = Math.round(clamp(api.freeW * 0.05, 20, 34));
          A.label(ctx, txt, cx, Y0 + H0 + big * 1.1, { size: big, weight: 800, color: now === 'go' ? '#1f7a3c' : now === 'early' ? '#b3261f' : '#ffffff' });
          A.label(ctx, now === 'early' || now === 'result' ? 'atinge pentru încă o încercare' : rf.best ? 'cel mai bun timp: ' + Math.round(rf.best) + ' ms' : 'media oamenilor: ~250 ms', cx, Y0 + H0 + big * 2.7, { size: A.labelSize(U) });
          info.innerHTML = 'Semnalul de la ochi la mână: ~0,2 s. Câinii și pisicile reacționează mai repede de 100 ms!';
        } else {
          if (mem.flashT > 0) { mem.flashT -= dt; if (mem.flashT <= 0) { mem.flash = -1; if (mem.state === 'wait2') memNext(); } }
          if (mem.state === 'show') { mem.flashT += 0; if (mem.flashT <= 0 && mem.flash === -1) { if (mem.pos < mem.seq.length) { mem.flash = mem.seq[mem.pos++]; mem.flashT = 0.5; } else { mem.state = 'input'; mem.idx = 0; } } }
          for (let i = 0; i < 4; i++) {
            const r = padRect(i), on = mem.flash === i;
            if (d3) ctx = api.gol; else padLit[i] = A.damp(padLit[i], on ? 1 : 0, on ? 30 : 10, dt);
            const L = padLit[i];
            /* clapă de lemn vopsit, cu desen propriu (se recunoaște și fără culoare) */
            const d = r.s * 0.05 * (1 - L), px = r.x, py = r.y + r.s * 0.05 - d, c0 = PADC[i], mx = px + r.s / 2, my = py + r.s / 2, q = r.s * 0.27;
            ctx.fillStyle = A.shade(c0, -0.5); A.roundRectPath(ctx, px, r.y + r.s * 0.06, r.s, r.s * 0.96, r.s * 0.09); ctx.fill();
            A.roundRectPath(ctx, px, py, r.s, r.s * 0.96, r.s * 0.09); ctx.fillStyle = A.mix(A.shade(c0, -0.12), A.shade(c0, 0.28), L); ctx.fill(); A.grainFill(ctx, 0, py, 0, py + r.s * 1.1, { dark: 0.3 * (1 - L), light: 0.2 });
            ctx.strokeStyle = L > 0.5 ? '#fffdf0' : '#1d332d'; ctx.lineWidth = L > 0.5 ? 6 : 1.6; ctx.stroke();
            ctx = api.ctx; ctx.save(); ctx.translate(mx, my); const gs = 1 + 0.16 * L; ctx.scale(gs, gs); ctx.fillStyle = '#fbf3dc'; ctx.strokeStyle = '#fbf3dc'; ctx.lineCap = 'round'; ctx.beginPath();
            if (i === 0) { ctx.moveTo(0, q * 0.95); ctx.bezierCurveTo(-q * 1.7, -q * 0.15, -q * 0.75, -q * 1.25, 0, -q * 0.42); ctx.bezierCurveTo(q * 0.75, -q * 1.25, q * 1.7, -q * 0.15, 0, q * 0.95); ctx.fill(); }
            else if (i === 1) { ctx.moveTo(-q * 0.8, q * 0.8); ctx.bezierCurveTo(-q * 1.1, -q * 0.6, 0, -q * 1.1, q * 0.9, -q * 0.9); ctx.bezierCurveTo(q * 1.1, q * 0.2, q * 0.4, q * 1.0, -q * 0.8, q * 0.8); ctx.fill(); ctx.strokeStyle = A.shade(c0, -0.25); ctx.lineWidth = q * 0.1; ctx.beginPath(); ctx.moveTo(-q * 0.95, q * 0.95); ctx.lineTo(q * 0.55, -q * 0.55); ctx.stroke(); }
            else if (i === 2) { ctx.moveTo(0, -q * 1.15); ctx.bezierCurveTo(q * 0.3, -q * 0.4, q * 0.85, -q * 0.1, q * 0.8, q * 0.42); ctx.bezierCurveTo(q * 0.72, q * 1.2, -q * 0.72, q * 1.2, -q * 0.8, q * 0.42); ctx.bezierCurveTo(-q * 0.85, -q * 0.1, -q * 0.3, -q * 0.4, 0, -q * 1.15); ctx.fill(); }
            else { ctx.arc(0, 0, q * 0.56, 0, 7); ctx.fill(); ctx.lineWidth = q * 0.17; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; ctx.moveTo(Math.cos(a) * q * 0.78, Math.sin(a) * q * 0.78); ctx.lineTo(Math.cos(a) * q * 1.08, Math.sin(a) * q * 1.08); } ctx.stroke(); }
            ctx.restore();
          }
          const ty = cy;
          A.label(ctx, mem.state === 'idle' ? 'Atinge ecranul ca să începi' : mem.state === 'over' ? 'Joc terminat · atinge ca să reîncepi' : mem.state === 'show' ? 'Uită-te…' : mem.state === 'input' ? 'Acum tu!' : 'Bravo!', cx, ty, { size: A.labelSize(U), weight: 800, bg: A.LABEL_BG });
          info.innerHTML = 'Rundă: <b>' + (mem.seq.length || 0) + '</b> · scor: <b>' + mem.score + '</b> · cel mai bun: <b>' + mem.best + '</b>';
        }
      }
      return { frame: frame };
    }
  });
})();
