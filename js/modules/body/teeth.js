/* Modul: Dinții — de lapte și definitivi, ce e înăuntru, caria și periajul (ilustrație de atlas pentru copii) */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  const ENAMEL = '#fbf8ee', DENTIN = '#f1d79a', PULP = '#f08a94', GUM = '#ee919d', BONE = '#e6d6b4';

  function mkView(api, wide, narrow) {
    const N = api.W < 700, r = N ? narrow : wide, f = window.Fit(api, r[2], r[3]);
    return {
      N: N, k: f.k, ls: clamp(13.5 / f.k, 16, 28),
      apply: function (ctx) { ctx.translate(f.ox, f.oy); ctx.scale(f.k, f.k); ctx.translate(-r[0], -r[1]); },
      inv: function (x, y) { const p = f.inv(x, y); return [p[0] + r[0], p[1] + r[1]]; }
    };
  }

  /* ---------- dinți văzuți din față (coroana); y = 0 la gingie, +y spre vârf ---------- */
  function crownPath(ctx, w, h, kind) {
    ctx.beginPath(); ctx.moveTo(-0.36 * w, -0.3 * h); ctx.bezierCurveTo(-0.42 * w, 0, -0.5 * w, 0.3 * h, -0.5 * w, 0.58 * h);
    if (kind === 'inc') { ctx.lineTo(-0.49 * w, 0.86 * h); ctx.quadraticCurveTo(-0.48 * w, h, -0.34 * w, h); ctx.lineTo(0.34 * w, h); ctx.quadraticCurveTo(0.48 * w, h, 0.49 * w, 0.86 * h); ctx.lineTo(0.5 * w, 0.58 * h); }
    else if (kind === 'can') { ctx.bezierCurveTo(-0.5 * w, 0.82 * h, -0.2 * w, 1.03 * h, 0, 1.04 * h); ctx.bezierCurveTo(0.2 * w, 1.03 * h, 0.5 * w, 0.82 * h, 0.5 * w, 0.58 * h); }
    else if (kind === 'pre') { ctx.bezierCurveTo(-0.5 * w, 0.9 * h, -0.22 * w, 1.03 * h, 0, 1.03 * h); ctx.bezierCurveTo(0.22 * w, 1.03 * h, 0.5 * w, 0.9 * h, 0.5 * w, 0.58 * h); }
    else { ctx.bezierCurveTo(-0.5 * w, 0.86 * h, -0.42 * w, 1.0 * h, -0.26 * w, 1.0 * h); ctx.quadraticCurveTo(-0.1 * w, 1.0 * h, 0, 0.86 * h); ctx.quadraticCurveTo(0.1 * w, 1.0 * h, 0.26 * w, 1.0 * h); ctx.bezierCurveTo(0.42 * w, 1.0 * h, 0.5 * w, 0.86 * h, 0.5 * w, 0.58 * h); }
    ctx.bezierCurveTo(0.5 * w, 0.3 * h, 0.42 * w, 0, 0.36 * w, -0.3 * h); ctx.closePath();
  }
  function crown(ctx, x, y, w, h, kind, up, z) {
    ctx.save(); ctx.translate(x, y); if (!up) ctx.scale(1, -1);
    crownPath(ctx, w, h, kind);
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, A.shade(ENAMEL, -0.07)); g.addColorStop(0.38, '#ffffff'); g.addColorStop(1, A.shade(ENAMEL, -0.2));
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    /* spre gingie smalțul e puțin mai gălbui, iar muchia e ușor translucidă */
    const v = ctx.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(236,214,160,0.5)'); v.addColorStop(0.4, 'rgba(236,214,160,0)'); v.addColorStop(0.86, 'rgba(190,205,225,0)'); v.addColorStop(1, 'rgba(180,196,220,0.4)');
    ctx.fillStyle = v; ctx.fillRect(-w, -h, w * 2, h * 3);
    /* luciul smalțului */
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-0.2 * w, 0.42 * h, 0.07 * w, 0.24 * h, 0.08, 0, TAU); ctx.fill();
    if (kind === 'mol') { ctx.strokeStyle = 'rgba(150,135,110,0.5)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0.86 * h); ctx.quadraticCurveTo(w * 0.02, 0.66 * h, 0, 0.46 * h); ctx.stroke(); }
    if (z < 1) { ctx.fillStyle = 'rgba(70,20,34,' + (1 - z) * 0.32 + ')'; ctx.fillRect(-w, -h, w * 2, h * 3); }
    ctx.restore();
    crownPath(ctx, w, h, kind); ctx.strokeStyle = 'rgba(140,124,100,0.75)'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  /* cum stau dinții pe arcadă, văzuți din față: cei din spate par mai înguști și mai mici */
  const SETS = {
    adultU: { w: [8.5, 7, 7.5, 7, 6.5, 10, 9.5, 8.5], k: ['inc', 'inc', 'can', 'pre', 'pre', 'mol', 'mol', 'mol'] },
    adultL: { w: [5.5, 6, 7, 7, 7, 11, 10.5, 9.5], k: ['inc', 'inc', 'can', 'pre', 'pre', 'mol', 'mol', 'mol'] },
    milkU: { w: [6.5, 5.5, 6.5, 7.5, 9], k: ['inc', 'inc', 'can', 'mol', 'mol'] },
    milkL: { w: [4.6, 5, 6, 8, 10], k: ['inc', 'inc', 'can', 'mol', 'mol'] }
  };
  const HEI = { inc: 64, can: 64, pre: 50, mol: 46 };
  function buildArch(adult, up) {
    const set = SETS[(adult ? 'adult' : 'milk') + (up ? 'U' : 'L')], S = set.w.reduce((a, b) => a + b, 0), TH = 1.08, RX = up ? 300 : 286, out = [];
    for (const side of [-1, 1]) { let s = 0; set.w.forEach((w, i) => { const t0 = s / S * TH; s += w; const t1 = s / S * TH, x0 = RX * Math.sin(t0), x1 = RX * Math.sin(t1), z = Math.cos((t0 + t1) / 2), zz = clamp((z - 0.47) / 0.53, 0, 1);
      let h = HEI[set.k[i]] * (adult ? 1 : 0.84) * (up ? 1 : 0.8) * lerp(0.72, 1, zz); if (set.k[i] === 'inc' && i === 1 && up) h *= 0.9;
      out.push({ x: 500 + side * (x0 + x1) / 2, w: (x1 - x0) * 0.97, z: zz, kind: set.k[i], up: up, h: h, gy: up ? 160 + (1 - z) * 92 : 444 - (1 - z) * 92, i: i, side: side }); }); }
    return out;
  }
  const OPEN = [[140, 300], [228, 190], [360, 132], [500, 122], [640, 132], [772, 190], [860, 300], [772, 414], [640, 468], [500, 480], [360, 468], [228, 414]];
  const LIPS = [[92, 300], [196, 168], [330, 100], [440, 80], [500, 94], [560, 80], [670, 100], [804, 168], [908, 300], [804, 446], [660, 510], [500, 528], [340, 510], [196, 446]];

  /* ---------- periuța de dinți (din lateral; capul e în origine, perii în sus) ---------- */
  function toothbrush(ctx, x, y, flip) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25); ctx.scale(1, flip);
    const col = '#2f9fe0';
    /* gâtul și mânerul */
    ctx.beginPath(); ctx.moveTo(18, -6); ctx.bezierCurveTo(60, -5, 90, -13, 130, -13); ctx.lineTo(300, -12); ctx.quadraticCurveTo(318, -10, 318, 0); ctx.quadraticCurveTo(318, 11, 300, 12); ctx.lineTo(130, 13); ctx.bezierCurveTo(90, 13, 60, 6, 18, 7); ctx.closePath();
    const hg = ctx.createLinearGradient(0, -13, 0, 13); hg.addColorStop(0, A.shade(col, 0.4)); hg.addColorStop(0.45, col); hg.addColorStop(1, A.shade(col, -0.4)); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = A.ink(col); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; A.roundRectPath(ctx, 150, -6, 110, 11, 5); ctx.fill(); ctx.strokeStyle = 'rgba(20,70,120,0.35)'; ctx.lineWidth = 1; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(160 + i * 11, -4); ctx.lineTo(160 + i * 11, 3); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(60, -4); ctx.quadraticCurveTo(100, -9, 140, -9); ctx.stroke();
    /* perii: smocuri albe cu vârfuri albastre */
    for (let i = 0; i < 10; i++) { const bx = -47 + i * 7.6, lean = (i - 4.5) * 0.35, c = i % 3 === 1 ? '#bfe4ff' : '#ffffff';
      ctx.beginPath(); ctx.moveTo(bx, -8); ctx.lineTo(bx + lean - 0.6, -35); ctx.quadraticCurveTo(bx + 3.2 + lean, -39, bx + 7 + lean, -35); ctx.lineTo(bx + 6.4, -8); ctx.closePath();
      const bg = ctx.createLinearGradient(0, -38, 0, -8); bg.addColorStop(0, '#6dc0f5'); bg.addColorStop(0.3, c); bg.addColorStop(1, A.shade(c, -0.18)); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = 'rgba(70,120,170,0.5)'; ctx.lineWidth = 0.8; ctx.stroke(); }
    /* capul periuței */
    A.roundRectPath(ctx, -54, -10, 80, 19, 9); const cg = ctx.createLinearGradient(0, -10, 0, 9); cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, '#c9d6e6'); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#8fa2b8'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }
  function candy(ctx, x, y, s, rot, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); const col = '#e8527a';
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * s * 0.8, 0); ctx.lineTo(sd * s * 1.7, -s * 0.6); ctx.quadraticCurveTo(sd * s * 1.5, 0, sd * s * 1.7, s * 0.6); ctx.closePath(); ctx.fillStyle = '#ffd0dc'; ctx.fill(); ctx.strokeStyle = A.ink(col); ctx.lineWidth = 1.2; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.72, 0, 0, TAU); const g = ctx.createRadialGradient(-s * 0.35, -s * 0.3, s * 0.1, 0, 0, s * 1.1); g.addColorStop(0, '#ff9ab4'); g.addColorStop(0.6, col); g.addColorStop(1, A.shade(col, -0.4)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.ink(col); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = s * 0.2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.6 - s * 0.3, -s); ctx.quadraticCurveTo(i * s * 0.6 + s * 0.2, 0, i * s * 0.6 - s * 0.3, s); ctx.stroke(); } ctx.restore();
    ctx.restore();
  }
  /* bacterie mică, alungită */
  function bacterium(ctx, x, y, r, rot, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); A.roundRectPath(ctx, -r, -r * 0.55, r * 2, r * 1.1, r * 0.55);
    const g = ctx.createLinearGradient(0, -r * 0.6, 0, r * 0.6); g.addColorStop(0, A.shade(col, 0.4)); g.addColorStop(0.5, col); g.addColorStop(1, A.shade(col, -0.35)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.ink(col); ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.2, r * 0.4, r * 0.13, 0, 0, TAU); ctx.fill(); ctx.restore();
  }

  /* ---------- dintele în secțiune (măsea), cu centrul gâtului dintelui în (0,0) ---------- */
  const T_OUT = [[-88, 0], [-103, -50], [-100, -110], [-78, -165], [-48, -180], [-22, -166], [0, -152], [22, -166], [48, -180], [78, -165], [100, -110], [103, -50], [88, 0], [84, 60], [78, 130], [66, 200], [54, 222], [42, 200], [30, 120], [14, 62], [0, 52], [-14, 62], [-30, 120], [-42, 200], [-54, 222], [-66, 200], [-78, 130], [-84, 60]];
  const T_DEN = [[-84, 4], [-85, -50], [-79, -104], [-60, -141], [-40, -150], [-20, -138], [0, -127], [20, -138], [40, -150], [60, -141], [79, -104], [85, -50], [84, 4], [0, 40]];
  const T_PULP = [[-40, -20], [-44, -70], [-28, -100], [0, -88], [28, -100], [44, -70], [40, -20], [38, 40], [50, 120], [57, 198], [51, 202], [40, 130], [20, 30], [0, 20], [-20, 30], [-40, 130], [-51, 202], [-57, 198], [-50, 120], [-38, 40]];

  defineModule({
    id: 'teeth', title: 'Dinții', sub: 'De lapte și definitivi, caria și periajul',
    start: function (api) {
      const ctx = api.ctx; let mode = 'mouth', adult = false, sugar = 0, days = 0, brush = null, plaque = [];
      const rm = api.row(''), bs = {};
      [['mouth', '😁 Gura'], ['inside', '🦷 În dinte'], ['caries', '🍬 Caria'], ['brush', '🪥 Periajul']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const r1 = api.row(''), r3 = api.row('');
      const ba = api.button(r1, '👶 Dinți de lapte (20)', () => { adult = false; arches = null; ba.classList.add('on'); bb.classList.remove('on'); api.say('Copiii mici au <b>20 de dinți de lapte</b>. Pe la <b>6 ani</b> încep să se clatine și să cadă, pentru că dedesubt cresc dinții definitivi, care îi împing afară.'); });
      const bb = api.button(r1, '🧑 Dinți definitivi (32)', () => { adult = true; arches = null; bb.classList.add('on'); ba.classList.remove('on'); api.say('Adulții au <b>32 de dinți definitivi</b>. Ei trebuie să țină <b>toată viața</b>, așa că trebuie îngrijiți! Ultimii, „măselele de minte”, apar abia pe la 18–25 de ani.'); }); ba.classList.add('on');
      const ds = api.slider(r3, { label: 'Zile fără periaj', min: 0, max: 30, step: 0.1, value: 0, fmt: (v) => Math.round(v) + ' zile', onInput: (v) => { days = v; } });
      api.button(r3, '🍬 Mănâncă dulciuri', () => { sugar = 1; days = Math.min(30, days + 3); ds.set(days); });
      api.button(r3, '🪥 Du-te la dentist', () => { days = 0; ds.set(0); api.say('Dentistul curăță dintele și astupă gaura cu o <b>plombă</b>. Mai bine: periază-te ca să nu ajungi aici! 😊'); });
      const MSG = { mouth: 'Dinții au formă diferită după ce fac: <b>incisivii</b> (în față) taie ca o foarfecă, <b>caninii</b> (colții) rup, iar <b>măselele</b> macină mâncarea, ca o moară.', inside: 'Un dinte e ca o casă cu mai multe straturi. Afară e <b>smalțul</b>, cel mai tare material din corp, mai tare decât osul! Înăuntru e <b>pulpa</b>, cu vase de sânge și un <b>nerv</b>: de aceea doare când ai o carie adâncă.', caries: 'În gură trăiesc <b>bacterii</b>. Când mâncăm dulciuri, ele mănâncă și ele zahărul și scot un <b>acid</b> care roade smalțul, încet-încet. Așa apare o gaură în dinte: <b>caria</b>. Mută glisorul și vezi ce se întâmplă dacă nu te speli pe dinți!', brush: 'Trage <b>periuța</b> cu degetul peste dinți ca să cureți placa (stratul lipicios cu bacterii). Periază-te de <b>2 ori pe zi</b>, câte <b>2 minute</b>!' };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); r1.style.display = m === 'mouth' ? '' : 'none'; r3.style.display = m === 'caries' ? '' : 'none'; api.say(MSG[m]); if (m === 'brush') resetPlaque(); api.layout(); }
      let arches = null;
      function getArches() { if (!arches) arches = { up: buildArch(adult, true), lo: buildArch(adult, false) }; return arches; }
      /* placa stă pe dinți: fiecare pată e așezată pe coroana unui dinte */
      function resetPlaque() { plaque = []; const ar = getArches(); for (let i = 0; i < 70; i++) { const up = i % 2, list = up ? ar.up : ar.lo, tt = list[(Math.floor(i / 2) * 7) % list.length], dir = up ? 1 : -1; plaque.push({ x: tt.x + (((i * 13) % 7) - 3) / 7 * tt.w * 0.8, y: tt.gy + dir * tt.h * (0.3 + ((i * 5) % 4) * 0.15), a: 1, up: up, r: (8 + (i % 4) * 2) * lerp(0.7, 1, tt.z), s: i * 1.7 }); } }
      let V = null, bxy = [820, 470], scrub = 0, flip = 1; const foam = [];
      api.pointer({ down: (x, y) => { if (!V) return; brush = V.inv(x, y); }, move: (x, y) => { if (!V || !brush) return; const p = V.inv(x, y), dd = Math.hypot(p[0] - brush[0], p[1] - brush[1]); scrub += dd; brush = p; bxy = p; for (const q of plaque) if (Math.hypot(q.x - p[0], q.y - p[1]) < 55) q.a = Math.max(0, q.a - 0.08); if (mode === 'brush' && scrub > 16) { scrub = 0; if (foam.length < 46) foam.push({ x: p[0] - 14 + (Math.random() - 0.5) * 64, y: p[1] + (Math.random() - 0.5) * 30, r: 4 + Math.random() * 6, life: 1 }); } }, up: () => { brush = null; } });

      const lab = (s, x, y, o) => A.label(ctx, s, x, y, Object.assign({ size: V.ls, bg: A.LABEL_BG }, o || {}));
      const smooth = (pts, tn) => { ctx.beginPath(); A.smoothPath(ctx, pts, true, tn === undefined ? 0.45 : tn); };

      /* ---------- gura deschisă, văzută din față ---------- */
      function gum(list, up) {
        const L = list.slice().sort((a, b) => a.x - b.x), dir = up ? 1 : -1, far = up ? 40 : 560;
        ctx.beginPath(); ctx.moveTo(120, 300); ctx.quadraticCurveTo(170, 300 - dir * 40, L[0].x - L[0].w * 0.55, L[0].gy + dir * 7);
        for (const tt of L) { const pap = dir * (5 + 3 * tt.z); ctx.quadraticCurveTo(tt.x, tt.gy - dir * (5 + 5 * tt.z), tt.x + tt.w * 0.52, tt.gy + pap); }
        const la = L[L.length - 1]; ctx.quadraticCurveTo(830, 300 - dir * 40, 880, 300); ctx.lineTo(880, far); ctx.lineTo(120, far); ctx.closePath();
        const g = ctx.createLinearGradient(0, up ? 120 : 480, 0, up ? 215 : 385); g.addColorStop(0, A.shade(GUM, -0.14)); g.addColorStop(0.5, GUM); g.addColorStop(1, A.shade(GUM, 0.2));
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.ink(GUM); ctx.lineWidth = 1.4; ctx.stroke();
        /* părțile din spate, mai în umbră */
        ctx.save(); ctx.clip(); const sh = ctx.createLinearGradient(140, 0, 860, 0); sh.addColorStop(0, 'rgba(70,14,30,0.4)'); sh.addColorStop(0.24, 'rgba(70,14,30,0)'); sh.addColorStop(0.76, 'rgba(70,14,30,0)'); sh.addColorStop(1, 'rgba(70,14,30,0.4)'); ctx.fillStyle = sh; ctx.fillRect(100, 40, 800, 520); ctx.restore();
        return la;
      }
      function mouth(t) {
        const ar = getArches();
        /* fața copilului, văzută de aproape: obraji, nas, pistrui, bărbie */
        A.cut(ctx, [[500, -420], [900, -330], [1090, -40], [1060, 320], [880, 590], [640, 690], [500, 702], [360, 690], [120, 590], [-60, 320], [-90, -40], [100, -330]], '#f5c29c', { line: '#b06a4a', lw: 3, box: [-60, -100, 1050, 690], dark: 0.07, light: 0.12 });
        ctx.fillStyle = 'rgba(236,112,96,0.42)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(500 + sd * 430, 130, 104, 74, sd * 0.2, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#cf8a62'; for (const sd of [-1, 1]) for (const [fx, fy, q] of [[330, 30, 6], [372, 62, 5], [300, 76, 5], [410, 22, 5], [350, 104, 4]]) { ctx.beginPath(); ctx.arc(500 + sd * fx, fy, q, 0, TAU); ctx.fill(); }
        A.cut(ctx, [[500, -150], [556, -70], [604, -24], [584, 14], [540, 6], [500, 22], [460, 6], [416, 14], [396, -24], [444, -70]], '#eba67e', { line: '#b06a4a', lw: 2.5, dark: 0.12 });
        ctx.fillStyle = '#8a4636'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(500 + sd * 46, 0, 17, 9, sd * -0.3, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = '#c77c58'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(500, 510, 96, 0.3 * Math.PI, 0.7 * Math.PI); ctx.stroke();
        ctx.save(); smooth(OPEN); ctx.clip();
        /* cavitatea gurii, cerul gurii și omușorul */
        const cg = ctx.createRadialGradient(500, 290, 30, 500, 300, 380); cg.addColorStop(0, '#2a0910'); cg.addColorStop(0.5, '#4a1220'); cg.addColorStop(1, '#6a1e2c'); ctx.fillStyle = cg; ctx.fillRect(100, 60, 800, 480);
        ctx.strokeStyle = 'rgba(240,150,165,0.16)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(330 + i * 26, 236 + i * 6); ctx.quadraticCurveTo(500, 196 + i * 16, 670 - i * 26, 236 + i * 6); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(484, 232); ctx.bezierCurveTo(488, 258, 488, 280, 500, 282); ctx.bezierCurveTo(512, 280, 512, 258, 516, 232); ctx.closePath(); A.volumeFill(ctx, 484, 232, 516, 282, '#b8485c', { hi: 0.2, lo: 0.3 });
        /* limba */
        const br = Math.sin(t * 0.8) * 2;
        smooth([[262, 480], [246, 404], [290, 334 + br], [380, 300 + br], [500, 290 + br], [620, 300 + br], [710, 334 + br], [754, 404], [738, 480], [500, 520]]);
        const tg = ctx.createRadialGradient(470, 330, 20, 500, 400, 300); tg.addColorStop(0, '#f6a0aa'); tg.addColorStop(0.55, '#e57888'); tg.addColorStop(1, '#b44e66'); ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = A.ink('#e57888'); ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(150,50,75,0.4)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(500, 306 + br); ctx.quadraticCurveTo(504, 370, 500, 440); ctx.stroke();
        ctx.fillStyle = 'rgba(255,225,228,0.22)'; for (let i = 0; i < 26; i++) { const px = 330 + ((i * 97) % 340), py = 330 + ((i * 53) % 96); ctx.beginPath(); ctx.arc(px, py, 2.2, 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(430, 338, 70, 16, -0.12, 0, TAU); ctx.fill();
        /* dinții: întâi cei din spate, apoi cei din față; apoi gingia peste rădăcina lor */
        for (const list of [ar.up, ar.lo]) { for (const tt of list.slice().sort((a, b) => a.z - b.z)) crown(ctx, tt.x, tt.gy, tt.w, tt.h, tt.kind, tt.up, tt.z); gum(list, list === ar.up); }
        ctx.restore();
        /* buzele */
        ctx.save(); ctx.beginPath(); A.smoothPath(ctx, LIPS, true, 0.45); A.smoothPath(ctx, OPEN, true, 0.45);
        const lg = ctx.createLinearGradient(0, 80, 0, 528); lg.addColorStop(0, '#c9566a'); lg.addColorStop(0.22, '#b84658'); lg.addColorStop(0.78, '#cf5e70'); lg.addColorStop(0.9, '#e68592'); lg.addColorStop(1, '#bf4c60'); ctx.fillStyle = lg; ctx.fill('evenodd');
        ctx.strokeStyle = A.ink('#c9566a'); ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.clip('evenodd');
        ctx.strokeStyle = 'rgba(110,26,44,0.22)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 15; i++) { const x = 290 + i * 30, c = (x - 500) * 0.06; ctx.moveTo(x, 474 + Math.abs(x - 500) * -0.05); ctx.quadraticCurveTo(x + c, 494, x + c * 1.4, 512); } ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(455, 500, 96, 7, 0.02, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(420, 104, 60, 6, -0.25, 0, TAU); ctx.fill();
        ctx.restore();
        return ar;
      }

      /* ---------- maxilarul în secțiune: gingie + os, pe toată lățimea ---------- */
      function jaw(cx, cy, centers) {
        const XL = Math.min(0, V.inv(0, 0)[0] - 20), XR = Math.max(1000, V.inv(api.W, 0)[0] + 20), YB = Math.max(700, V.inv(0, api.H)[1] + 20);
        const bump = (x) => { let b = 0; for (const c of centers) { const d = (Math.abs(x - c) - 100) / 28; b += Math.exp(-d * d); } return Math.min(1, b); };
        const gumY = (x) => cy + 10 - 36 * bump(x), boneY = (x) => cy + 56 - 22 * bump(x);
        /* osul */
        ctx.beginPath(); ctx.moveTo(XL, boneY(XL)); for (let x = XL; x <= XR; x += 10) ctx.lineTo(x, boneY(x)); ctx.lineTo(XR, YB); ctx.lineTo(XL, YB); ctx.closePath();
        const bg = ctx.createLinearGradient(0, cy + 40, 0, cy + 420); bg.addColorStop(0, A.shade(BONE, 0.12)); bg.addColorStop(0.2, BONE); bg.addColorStop(1, A.shade(BONE, -0.3)); ctx.fillStyle = bg; ctx.fill();
        /* osul e ca un burete: are goluri mici */
        ctx.fillStyle = 'rgba(168,128,104,0.5)';
        for (let ix = Math.floor(XL / 44); ix * 44 < XR; ix++) for (let iy = 0; iy < 8; iy++) { const h = Math.abs(Math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453) % 1, h2 = (h * 7.13) % 1, x = ix * 44 + h * 30, y = cy + 92 + iy * 40 + h2 * 22; if (y > cy + 250 && y < cy + 304) continue; ctx.beginPath(); ctx.ellipse(x, y, 7 + h * 8, 5 + h2 * 6, h * 3, 0, TAU); ctx.fill(); }
        /* canalul prin care vin nervul și vasele de sânge */
        ctx.fillStyle = '#b98f80'; ctx.fillRect(XL, cy + 256, XR - XL, 42); ctx.strokeStyle = 'rgba(110,70,60,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(XL, cy + 256); ctx.lineTo(XR, cy + 256); ctx.moveTo(XL, cy + 298); ctx.lineTo(XR, cy + 298); ctx.stroke();
        ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const [dy, col] of [[266, '#d8394f'], [277, '#f1cf55'], [288, '#4f6fe6']]) { ctx.strokeStyle = col; ctx.beginPath(); for (let x = XL; x <= XR; x += 24) { const y = cy + dy + Math.sin(x * 0.02 + dy) * 1.6; x === XL ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
        /* gingia */
        ctx.beginPath(); ctx.moveTo(XL, gumY(XL)); for (let x = XL; x <= XR; x += 8) ctx.lineTo(x, gumY(x)); for (let x = XR; x >= XL; x -= 10) ctx.lineTo(x, boneY(x)); ctx.closePath();
        const gg = ctx.createLinearGradient(0, cy - 30, 0, cy + 60); gg.addColorStop(0, A.shade(GUM, 0.2)); gg.addColorStop(0.5, GUM); gg.addColorStop(1, A.shade(GUM, -0.28)); ctx.fillStyle = gg; ctx.fill();
        ctx.strokeStyle = A.ink(GUM); ctx.lineWidth = 1.8; ctx.beginPath(); for (let x = XL; x <= XR; x += 8) x === XL ? ctx.moveTo(x, gumY(x)) : ctx.lineTo(x, gumY(x)); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = XL; x <= XR; x += 8) x === XL ? ctx.moveTo(x, gumY(x) + 5) : ctx.lineTo(x, gumY(x) + 5); ctx.stroke();
      }
      const at = (P, cx, cy) => P.map((q) => [cx + q[0], cy + q[1]]);
      /* dinte întreg (vecinii): doar forma, cu smalț pe coroană */
      function wholeTooth(cx, cy) {
        ctx.save(); smooth(at(T_OUT, cx, cy)); ctx.strokeStyle = 'rgba(120,60,70,0.6)'; ctx.lineWidth = 7; ctx.stroke();
        const g = ctx.createLinearGradient(cx - 100, 0, cx + 100, 0); g.addColorStop(0, A.shade(ENAMEL, -0.06)); g.addColorStop(0.35, '#ffffff'); g.addColorStop(1, A.shade(ENAMEL, -0.2)); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.clip(); const rg = ctx.createLinearGradient(0, cy - 10, 0, cy + 40); rg.addColorStop(0, 'rgba(226,204,150,0)'); rg.addColorStop(1, 'rgba(226,204,150,0.9)'); ctx.fillStyle = rg; ctx.fillRect(cx - 120, cy - 10, 240, 260);
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(cx - 52, cy - 96, 10, 42, 0.12, 0, TAU); ctx.fill(); ctx.restore();
        smooth(at(T_OUT, cx, cy)); ctx.strokeStyle = 'rgba(140,124,100,0.8)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
      }
      /* dinte tăiat pe mijloc: smalț, dentină, pulpă; k = cât de avansată e caria (0..1) */
      function cutTooth(cx, cy, t, k, hot) {
        const out = at(T_OUT, cx, cy);
        ctx.save();
        /* ligamentul care ține rădăcina în os */
        smooth(out); ctx.strokeStyle = 'rgba(120,60,70,0.6)'; ctx.lineWidth = 7; ctx.stroke();
        /* smalțul (tot conturul), apoi dentina peste */
        const tcol = A.mix(ENAMEL, '#efe0b4', k);
        const eg = ctx.createLinearGradient(cx - 104, cy - 180, cx + 104, cy); eg.addColorStop(0, '#ffffff'); eg.addColorStop(0.5, tcol); eg.addColorStop(1, A.shade(tcol, -0.16)); ctx.fillStyle = eg; ctx.fill();
        ctx.save(); ctx.clip();
        /* rădăcina e acoperită de cement, nu de smalț */
        ctx.fillStyle = '#e8cf92'; ctx.fillRect(cx - 120, cy - 2, 240, 240);
        ctx.beginPath(); A.smoothPath(ctx, at(T_DEN, cx, cy), true, 0.45); ctx.rect(cx - 82, cy + 2, 164, 236);
        const dg = ctx.createLinearGradient(cx - 90, cy - 150, cx + 90, cy + 200); dg.addColorStop(0, A.shade(DENTIN, 0.2)); dg.addColorStop(0.5, DENTIN); dg.addColorStop(1, A.shade(DENTIN, -0.18)); ctx.fillStyle = dg; ctx.fill();
        /* între rădăcini e os, nu dentină: îl redesenează conturul de mai jos; canalele fine ale dentinei */
        ctx.strokeStyle = 'rgba(170,130,60,0.16)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 26; i++) { const a = -Math.PI + i / 25 * Math.PI; ctx.moveTo(cx + Math.cos(a) * 46, cy - 56 + Math.sin(a) * 44); ctx.lineTo(cx + Math.cos(a) * 82, cy - 50 + Math.sin(a) * 92); } ctx.stroke();
        /* pulpa, cu vase de sânge și nerv */
        ctx.beginPath(); A.smoothPath(ctx, at(T_PULP, cx, cy), true, 0.45);
        const pc = hot ? A.mix(PULP, '#ff5a66', 0.5 + 0.2 * Math.sin(t * 4)) : PULP, pg = ctx.createRadialGradient(cx - 10, cy - 70, 5, cx, cy - 40, 150); pg.addColorStop(0, A.shade(pc, 0.25)); pg.addColorStop(1, A.shade(pc, -0.22)); ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = A.ink(pc); ctx.lineWidth = 1.3; ctx.stroke();
        ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const sd of [-1, 1]) for (const [off, col] of [[-5, '#d8394f'], [0, '#f1cf55'], [5, '#4f6fe6']]) { ctx.strokeStyle = col; ctx.beginPath(); A.smoothPath(ctx, [[cx + sd * 54 + off * 0.5, cy + 232], [cx + sd * 53 + off * 0.5, cy + 196], [cx + sd * 44 + off * 0.6, cy + 120], [cx + sd * 30 + off, cy + 30], [cx + sd * 24 + off, cy - 30], [cx + sd * (14 + (off + 5) * 2.4), cy - 80]], false); ctx.stroke(); }
        ctx.restore();
        /* caria: întâi o pată în smalț, apoi o gaură tot mai adâncă */
        if (k > 0.25) { const hk = (k - 0.25) / 0.75, px = cx - 58 + hk * 20, py = cy - 172 + hk * 44; ctx.save(); smooth(out); ctx.clip(); ctx.fillStyle = 'rgba(140,96,48,0.55)'; A.blob(ctx, px, py, 16 + hk * 40, 2, { amp: 0.25, points: 9, seed: 3, sy: 1 + hk * 0.5 }); ctx.fill(); ctx.fillStyle = '#4a3320'; A.blob(ctx, px, py - 2, 9 + hk * 33, 1, { amp: 0.25, points: 9, seed: 5, sy: 1 + hk * 0.6 }); ctx.fill(); ctx.restore(); }
        smooth(out); ctx.strokeStyle = 'rgba(140,124,100,0.9)'; ctx.lineWidth = 1.8; ctx.stroke();
        /* luciu discret pe smalț */
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 96, cy - 60); ctx.quadraticCurveTo(cx - 97, cy - 110, cx - 80, cy - 150); ctx.stroke();
        ctx.restore();
      }
      /* vasele și nervul urcă din canal spre vârful rădăcinilor */
      function feeders(cx, cy) { ctx.save(); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; for (const sd of [-1, 1]) for (const [off, col, dy] of [[-5, '#d8394f', 266], [0, '#f1cf55', 277], [5, '#4f6fe6', 288]]) { ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(cx + sd * 54 + off * 0.5, cy + 226); ctx.quadraticCurveTo(cx + sd * 56 + off, cy + 250, cx + sd * 66 + off, cy + dy); ctx.stroke(); } ctx.restore(); }

      setMode('mouth');
      return {
        frame: function (dt, t) {
          A.scene(ctx, api.W, api.H, 'body');
          V = mode === 'inside' ? mkView(api, [0, 0, 1000, 600], [200, 20, 600, 710]) : mode === 'caries' ? mkView(api, [0, 0, 1000, 600], [200, -110, 600, 760]) : mkView(api, [0, -50, 1000, 690], [70, -50, 860, 700]);
          const N = V.N, ls = V.ls;
          ctx.save(); V.apply(ctx);
          if (mode === 'mouth') {
            const ar = mouth(t), U = ar.up, can = U.find((q) => q.kind === 'can' && q.side < 0), mol = U.filter((q) => q.kind === 'mol' && q.side > 0)[0];
            lab('Incisivi: taie', 500, N ? 30 : 52, { tx: 500 - U[0].w * 0.5, ty: U[0].gy + U[0].h * 0.55 });
            lab('Canini: rup', N ? 200 : 210, N ? 60 : 56, { tx: can.x, ty: can.gy + can.h * 0.6 });
            lab('Măsele: macină', N ? 790 : 800, N ? 60 : 56, { tx: mol.x, ty: mol.gy + mol.h * 0.6 });
            A.text(ctx, adult ? '32 de dinți' : '20 de dinți de lapte', 500, N ? 590 : 572, { size: ls * 1.3, color: '#7a2c3a', halo: false });
          } else if (mode === 'inside') {
            const cx = 500, cy = 300;
            jaw(cx, cy, [cx - 330, cx, cx + 330]); wholeTooth(cx - 330, cy); wholeTooth(cx + 330, cy); feeders(cx, cy); cutTooth(cx, cy, t, 0, false);
            window.NervePulse(ctx, [[cx - 4, cy - 70], [cx - 22, cy - 10], [cx - 40, cy + 100], [cx - 53, cy + 196], [cx - 58, cy + 250], [cx - 110, cy + 277], [cx - 260, cy + 277]], t, { n: 2, nerve: 'rgba(255,220,120,0)', r: 7, speed: 0.45 });
            if (N) {
              lab('Smalțul — cel mai tare din corp', 500, 62, { tx: cx - 50, ty: cy - 174 }); lab('Dentina', 290, 232, { tx: cx - 70, ty: cy - 62 }); lab('Pulpa, cu nervul', 694, 172, { tx: cx + 22, ty: cy - 62 });
              lab('Gingia', 716, 326, { tx: cx + 150, ty: cy + 18 }); lab('Rădăcina, în os', 690, 452, { tx: cx + 64, ty: cy + 150 }); lab('Osul', 290, 440, { tx: cx - 150, ty: cy + 150 }); lab('Nervul și vasele de sânge', 500, 660, { tx: cx - 160, ty: cy + 277 });
            } else {
              lab('Smalțul — cel mai tare din corp', 210, 96, { tx: cx - 86, ty: cy - 142 }); lab('Dentina', 190, 216, { tx: cx - 70, ty: cy - 62 }); lab('Pulpa, cu nervul', 820, 150, { tx: cx + 22, ty: cy - 62 });
              lab('Gingia', 716, 256, { tx: cx + 150, ty: cy + 14 }); lab('Rădăcina, în os', 800, 452, { tx: cx + 64, ty: cy + 150 }); lab('Osul', 250, 440, { tx: cx - 150, ty: cy + 150 }); lab('Nervul și vasele de sânge', 780, 540, { tx: cx + 200, ty: cy + 277 });
            }
          } else if (mode === 'caries') {
            if (sugar > 0) sugar = Math.max(0, sugar - dt * 0.3);
            const k = clamp(days / 30, 0, 1), cx = N ? 500 : 390, cy = 330;
            jaw(cx, cy, [cx]); feeders(cx, cy); cutTooth(cx, cy, t, k, k >= 0.85);
            if (k >= 0.85) window.NervePulse(ctx, [[cx - 20, cy - 86], [cx - 26, cy - 10], [cx - 40, cy + 100], [cx - 53, cy + 196], [cx - 58, cy + 250], [cx - 110, cy + 277], [cx - 300, cy + 277]], t, { n: 3, nerve: 'rgba(255,220,120,0)', r: 7, speed: 0.7, color: '#ffb36a' });
            /* placa: strat lipicios pe coroană */
            ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(226,204,126,' + (0.2 + k * 0.6) + ')'; ctx.lineWidth = 5 + k * 11; ctx.beginPath(); A.smoothPath(ctx, [[-98, -112], [-80, -162], [-50, -182], [-24, -170], [-4, -156]].map((q) => [cx + q[0], cy + q[1]]), false); ctx.stroke(); ctx.restore();
            /* bacteriile și acidul lor */
            const nb = 3 + Math.round(k * 12 + sugar * 6);
            for (let i = 0; i < nb; i++) { const a = i * 2.4 + t * 0.35, bx = cx - 56 + Math.cos(a) * (26 + (i % 4) * 11), by = cy - 192 + Math.sin(a) * 15 - (i % 3) * 5; if (sugar > 0.2 || k > 0.3) { const u = ((t * 0.6 + i * 0.37) % 1); ctx.fillStyle = 'rgba(196,240,90,' + 0.7 * (1 - u) + ')'; ctx.beginPath(); ctx.ellipse(bx, by + 9 + u * 16, 2.2, 3, 0, 0, TAU); ctx.fill(); } bacterium(ctx, bx, by, 8, a * 0.7 + i, i % 2 ? '#7ac85a' : '#b77ae0'); }
            if (sugar > 0.05) candy(ctx, cx + 56, cy - 262 + (1 - sugar) * 46, 20, 0.3 + (1 - sugar) * 0.8, clamp(sugar * 1.6, 0, 1));
            const stage = k < 0.25 ? ['Dinte sănătos', '#7dffb0'] : k < 0.55 ? ['Smalțul începe să se strice', '#ffe08a'] : k < 0.85 ? ['Carie: gaura ajunge în dentină', '#ffb070'] : ['Doare! Caria a ajuns la nerv', '#ff7a8a'];
            const tx = N ? 500 : 770, ty = N ? -76 : 90;
            A.text(ctx, stage[0], tx, ty, { size: ls * (N ? 1.15 : 1.3), color: stage[1] });
            A.text(ctx, 'bacterii + zahăr = acid', tx, ty + ls * 2.1, { size: ls * 1.05 }); A.text(ctx, 'acidul roade smalțul', tx, ty + ls * 3.5, { size: ls * 0.95, color: 'rgba(255,255,255,0.78)' });
            A.text(ctx, 'Periajul scoate bacteriile', tx, ty + ls * 5.3, { size: ls * 1.05, color: '#b0ffcc' });
          } else {
            mouth(t);
            /* placa: pete gălbui, lipicioase, cu bacterii mici */
            for (const q of plaque) if (q.a > 0.05) { ctx.fillStyle = 'rgba(218,194,104,' + q.a * 0.72 + ')'; A.blob(ctx, q.x, q.y, q.r, 0, { amp: 0.35, points: 7, seed: q.s }); ctx.fill(); if (q.a > 0.5) { ctx.fillStyle = 'rgba(96,160,70,' + q.a * 0.9 + ')'; ctx.beginPath(); ctx.ellipse(q.x + 2, q.y + 1, 2.8, 1.5, q.s, 0, TAU); ctx.fill(); } }
            /* spuma: bule mici care apar unde freci și dispar repede */
            for (let i = foam.length - 1; i >= 0; i--) { const f = foam[i]; f.life -= dt * 0.9; if (f.life <= 0) { foam.splice(i, 1); continue; } f.y -= dt * 6; ctx.fillStyle = 'rgba(255,255,255,' + 0.5 * f.life + ')'; ctx.strokeStyle = 'rgba(255,255,255,' + 0.85 * f.life + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1.2 - 0.3 * f.life), 0, TAU); ctx.fill(); ctx.stroke(); }
            flip = A.damp(flip, bxy[1] > 300 ? -1 : 1, 14, dt);
            toothbrush(ctx, bxy[0], bxy[1] + 26 * flip + (brush ? Math.sin(t * 22) * 1.5 : 0), Math.abs(flip) < 0.08 ? 0.08 : flip);
            const left = plaque.filter((q) => q.a > 0.3).length;
            A.text(ctx, left ? 'Trage periuța peste dinți · placă rămasă: ' + left : 'Dinți curați! Bravo!', 500, N ? 580 : 566, { size: ls * (N ? 1 : 1.2), color: left ? '#fff' : '#7dffb0' });
            if (!left && Math.random() < 0.002) resetPlaque();
          }
          ctx.restore();
        }
      };
    }
  });
})();
