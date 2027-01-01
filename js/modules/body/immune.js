/* Modul: Microbii și apărarea corpului — spălatul pe mâini, globulele albe, vaccinul */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  function mkView(api, wide, narrow) {
    const N = api.W < 700, r = N ? narrow : wide, f = window.Fit(api, r[2], r[3]);
    return {
      N: N, k: f.k, ls: clamp(13.5 / f.k, 16, 34),
      apply: function (ctx) { ctx.translate(f.ox, f.oy); ctx.scale(f.k, f.k); ctx.translate(-r[0], -r[1]); },
      inv: function (x, y) { const p = f.inv(x, y); return [p[0] + r[0], p[1] + r[1]]; }
    };
  }
  function mixHex(c1, c2, t) { const a = A.hex(c1), b = A.hex(c2), h = (v) => ('0' + Math.round(v).toString(16)).slice(-2); return '#' + h(lerp(a[0], b[0], t)) + h(lerp(a[1], b[1], t)) + h(lerp(a[2], b[2], t)); }
  /* microb: corp moale, cu volum, și tulpinițe cu căpăcel pe margine */
  function germ(ctx, x, y, r, t, col, face, a) {
    ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a; ctx.translate(x, y);
    const dk = A.shade(col, -0.4);
    ctx.strokeStyle = dk; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.beginPath();
    for (let k = 0; k < 9; k++) { const an = k / 9 * TAU + t * 0.5; ctx.moveTo(Math.cos(an) * r * 0.9, Math.sin(an) * r * 0.9); ctx.lineTo(Math.cos(an) * r * 1.4, Math.sin(an) * r * 1.4); }
    ctx.stroke();
    ctx.beginPath(); for (let k = 0; k < 9; k++) { const an = k / 9 * TAU + t * 0.5, px = Math.cos(an) * r * 1.5, py = Math.sin(an) * r * 1.5; ctx.moveTo(px + r * 0.19, py); ctx.arc(px, py, r * 0.19, 0, TAU); }
    ctx.fillStyle = A.shade(col, -0.1); ctx.fill(); ctx.strokeStyle = dk; ctx.lineWidth = Math.max(0.8, r * 0.07); ctx.stroke();
    A.blob(ctx, 0, 0, r, t + x * 0.01, { amp: 0.12, points: 8 });
    const g = ctx.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.08, 0, 0, r * 1.15); g.addColorStop(0, A.shade(col, 0.5)); g.addColorStop(0.5, col); g.addColorStop(1, A.shade(col, -0.42));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = dk; ctx.lineWidth = Math.max(1, r * 0.08); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.beginPath(); for (const [dx, dy, rr] of [[0.5, 0.42, 0.13], [-0.55, 0.38, 0.1], [0.1, 0.68, 0.09]]) { ctx.moveTo(dx * r + rr * r, dy * r); ctx.arc(dx * r, dy * r, rr * r, 0, TAU); } ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.55, r * 0.26, r * 0.12, -0.6, 0, TAU); ctx.fill();
    if (face !== false) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.12, r * 0.21, 0, TAU); ctx.arc(r * 0.3, -r * 0.12, r * 0.21, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1c2a1e'; ctx.beginPath(); ctx.arc(-r * 0.26, -r * 0.08, r * 0.1, 0, TAU); ctx.arc(r * 0.34, -r * 0.08, r * 0.1, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#1c2a1e'; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.arc(0, r * 0.5, r * 0.22, Math.PI + 0.55, -0.55); ctx.stroke();
    }
    ctx.restore();
  }
  /* globulă albă: celulă mare și moale, cu nucleu din mai mulți lobi */
  function wbc(ctx, x, y, r, t) {
    ctx.save();
    A.blob(ctx, x, y, r, t * 1.4 + x * 0.01, { amp: 0.16, points: 10 });
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.12); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#e6e8f6'); g.addColorStop(1, '#a4aad0');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#7b81aa'; ctx.lineWidth = Math.max(1, r * 0.05); ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(150,130,200,0.38)'; ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1, d = r * (0.52 + (i % 3) * 0.14), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; ctx.moveTo(px + r * 0.045, py); ctx.arc(px, py, r * 0.045, 0, TAU); } ctx.fill();
    const nx = x + r * 0.16, ny = y + r * 0.1, wob = Math.sin(t * 0.9 + x * 0.02) * 0.06;
    ctx.beginPath(); for (const [dx, dy, rr] of [[-0.24, -0.04 + wob, 0.27], [0.1, 0.24, 0.28], [0.3, -0.14 - wob, 0.25]]) { ctx.moveTo(nx + (dx + rr) * r, ny + dy * r); ctx.arc(nx + dx * r, ny + dy * r, rr * r, 0, TAU); }
    const ng = ctx.createRadialGradient(nx - r * 0.3, ny - r * 0.3, 0, nx, ny, r * 0.75); ng.addColorStop(0, '#bba6ee'); ng.addColorStop(0.6, '#8667cc'); ng.addColorStop(1, '#5d4399'); ctx.fillStyle = ng; ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#23263a'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.3, r * 0.075, 0, TAU); ctx.arc(x - r * 0.05, y - r * 0.32, r * 0.075, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x - r * 0.5, y - r * 0.56, r * 0.2, r * 0.09, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /* anticorp: cleștișor în formă de Y */
  function antibody(ctx, x, y, s, a, col) {
    col = col || '#ffd84a'; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); ctx.moveTo(0, s); ctx.lineTo(0, 0); ctx.lineTo(-s * 0.7, -s * 0.8); ctx.moveTo(0, 0); ctx.lineTo(s * 0.7, -s * 0.8); };
    path(); ctx.strokeStyle = A.shade(col, -0.5); ctx.lineWidth = s * 0.42; ctx.stroke();
    path(); ctx.strokeStyle = col; ctx.lineWidth = s * 0.24; ctx.stroke();
    ctx.fillStyle = A.shade(col, 0.5); ctx.beginPath(); ctx.arc(-s * 0.7, -s * 0.8, s * 0.1, 0, TAU); ctx.arc(s * 0.7, -s * 0.8, s * 0.1, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /* jumătate de capsulă (dir = -1 stânga, +1 dreapta), cu volum de cilindru */
  function capHalf(ctx, dir, col, open) {
    ctx.save(); ctx.scale(dir, 1);
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(26, -20); ctx.arc(26, 0, 20, -Math.PI / 2, Math.PI / 2); ctx.lineTo(0, 20); ctx.closePath();
    const g = ctx.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, A.shade(col, -0.12)); g.addColorStop(0.28, A.shade(col, 0.5)); g.addColorStop(0.6, col); g.addColorStop(1, A.shade(col, -0.45));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.ink(col === '#ffffff' ? '#aeb8cc' : col); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(5, -11); ctx.lineTo(27, -11); ctx.stroke();
    if (open) { ctx.beginPath(); ctx.ellipse(0, 0, 6, 20, 0, 0, TAU); ctx.fillStyle = A.shade(col === '#ffffff' ? '#aeb8cc' : col, -0.5); ctx.fill(); }
    ctx.restore();
  }
  /* seringa: ac, corp de sticlă cu lichid, piston (push 0..1) */
  function syringe(ctx, push) {
    const xh = 148 - push * 118;
    ctx.save(); ctx.lineJoin = 'round';
    /* acul și conul lui */
    ctx.beginPath(); ctx.moveTo(-70, 0.6); ctx.lineTo(-24, -2); ctx.lineTo(-24, 2); ctx.closePath(); ctx.fillStyle = '#c9d2de'; ctx.fill(); ctx.strokeStyle = '#7a8698'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-26, -5); ctx.lineTo(-10, -11); ctx.lineTo(-10, 11); ctx.lineTo(-26, 5); ctx.closePath(); ctx.fillStyle = '#8fb6e0'; ctx.fill(); ctx.strokeStyle = '#4a6f9c'; ctx.lineWidth = 1.2; ctx.stroke();
    /* tija pistonului și capătul pe care apeși */
    A.cylinder(ctx, xh + 8, -5, 142, 10, '#aab4c4'); A.cylinder(ctx, xh + 148, -24, 10, 48, '#8a96a8', true);
    /* lichidul */
    if (xh > -4) { const lg = ctx.createLinearGradient(0, -19, 0, 19); lg.addColorStop(0, '#bfe9ff'); lg.addColorStop(0.4, '#7ad0ff'); lg.addColorStop(1, '#3f9fd8'); ctx.fillStyle = lg; ctx.fillRect(-5, -19, xh + 5, 38); }
    /* capul de cauciuc al pistonului */
    A.cylinder(ctx, xh, -20, 11, 40, '#3a4252', true);
    /* corpul de sticlă, cu gradații */
    A.roundRectPath(ctx, -10, -24, 170, 48, 8); ctx.fillStyle = 'rgba(220,236,255,0.2)'; ctx.fill(); ctx.strokeStyle = 'rgba(235,244,255,0.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 10; i++) { ctx.moveTo(8 + i * 14, -24); ctx.lineTo(8 + i * 14, i % 2 ? -17 : -12); } ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(148, 13); ctx.stroke();
    /* aripioarele pentru degete */
    A.cylinder(ctx, 160, -34, 11, 68, '#8fb6e0', true);
    ctx.restore();
  }
  function shieldIcon(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.75, s * 0.85, -s * 0.7, s * 0.9, -s * 0.6); ctx.bezierCurveTo(s * 0.95, s * 0.2, s * 0.5, s * 0.75, 0, s); ctx.bezierCurveTo(-s * 0.5, s * 0.75, -s * 0.95, s * 0.2, -s * 0.9, -s * 0.6); ctx.bezierCurveTo(-s * 0.85, -s * 0.7, -s * 0.5, -s * 0.75, 0, -s); ctx.closePath();
    const g = ctx.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#a8dcff'); g.addColorStop(1, '#2f7fc8'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#1f558c'; ctx.lineWidth = Math.max(1, s * 0.12); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-s * 0.38, 0); ctx.lineTo(-s * 0.08, s * 0.3); ctx.lineTo(s * 0.42, -s * 0.3); ctx.stroke(); ctx.restore();
  }
  function bulbIcon(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y);
    A.roundRectPath(ctx, -s * 0.3, s * 0.55, s * 0.6, s * 0.42, s * 0.1); ctx.fillStyle = '#9aa4b6'; ctx.fill(); ctx.strokeStyle = '#5b6577'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.62, Math.PI * 0.72, Math.PI * 0.28); ctx.lineTo(s * 0.26, s * 0.6); ctx.lineTo(-s * 0.26, s * 0.6); ctx.closePath();
    const g = ctx.createRadialGradient(-s * 0.2, -s * 0.2, 0, 0, 0, s * 0.8); g.addColorStop(0, '#fff8c8'); g.addColorStop(0.6, '#ffd84a'); g.addColorStop(1, '#e0a020'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#a8761a'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  }
  function drop(ctx, x, y, s, col) { ctx.beginPath(); ctx.moveTo(x, y - s * 1.5); ctx.bezierCurveTo(x + s * 1.1, y - s * 0.1, x + s, y + s, x, y + s); ctx.bezierCurveTo(x - s, y + s, x - s * 1.1, y - s * 0.1, x, y - s * 1.5); ctx.fillStyle = col; ctx.fill(); }
  function dotIcon(ctx, x, y, r, col) { const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); g.addColorStop(0, A.shade(col, 0.45)); g.addColorStop(1, A.shade(col, -0.2)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  /* globulă roșie estompată, pentru fundalul din sânge */
  function rbcBg() {
    return A.cached('immune-rbc', 96, 96, (c, w) => { const m = w / 2, r = w * 0.46, g = c.createRadialGradient(m, m, 0, m, m, r); g.addColorStop(0, '#7a1c30'); g.addColorStop(0.35, '#9a2a40'); g.addColorStop(0.62, '#c03c52'); g.addColorStop(0.85, '#a83046'); g.addColorStop(1, '#701a2c'); c.fillStyle = g; c.beginPath(); c.arc(m, m, r, 0, TAU); c.fill(); });
  }
  /* o mână cu palma spre noi: s = -1 mâna din stânga, +1 cea din dreapta (degetul mare e spre exterior) */
  const SKIN = '#f2c09a';
  function hand(ctx, cx, cy, s) {
    const P = (x, y) => [cx + s * x, cy + y], ink = A.ink(SKIN), LW = 2;
    const lit = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, A.shade(SKIN, -0.1)); g.addColorStop(0.32, A.shade(SKIN, 0.12)); g.addColorStop(0.7, SKIN); g.addColorStop(1, A.shade(SKIN, -0.24)); return g; };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    /* încheietura și antebrațul */
    { const a = P(-52, 110), b = P(52, 110), c = P(58, 200), d = P(-58, 200); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fillStyle = lit(cx - 60, cx + 60); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(d[0], d[1]); ctx.moveTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke(); }
    /* manșeta mânecii */
    { const SL = '#4f7fc0', pts = [[-66, 172], [0, 166], [66, 172], [72, 226], [0, 232], [-72, 226]].map((q2) => P(q2[0], q2[1])); ctx.beginPath(); A.smoothPath(ctx, pts, true, 0.3); const g = ctx.createLinearGradient(cx - 72, 0, cx + 72, 0); g.addColorStop(0, A.shade(SL, 0.05)); g.addColorStop(0.3, A.shade(SL, 0.25)); g.addColorStop(1, A.shade(SL, -0.35)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.ink(SL); ctx.lineWidth = LW; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5; const e0 = P(-60, 184), e1 = P(0, 178), e2 = P(60, 184); ctx.beginPath(); ctx.moveTo(e0[0], e0[1]); ctx.quadraticCurveTo(e1[0], e1[1], e2[0], e2[1]); ctx.stroke(); }
    /* degetele: bază, vârf, grosime */
    const F = [[-58, -34, -86, -126, 28], [-24, -50, -36, -176, 30], [12, -54, 12, -196, 31], [46, -48, 60, -174, 30], [66, 44, 132, -44, 35]];
    for (const f of F) {
      const b = P(f[0], f[1]), tp = P(f[2], f[3]), w = f[4], dx = tp[0] - b[0], dy = tp[1] - b[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, ang = Math.atan2(dy, dx), rt = w * 0.43;
      ctx.beginPath(); ctx.moveTo(b[0] + nx * w / 2, b[1] + ny * w / 2); ctx.lineTo(tp[0] + nx * rt, tp[1] + ny * rt); ctx.arc(tp[0], tp[1], rt, ang + Math.PI / 2, ang - Math.PI / 2, true); ctx.lineTo(b[0] - nx * w / 2, b[1] - ny * w / 2); ctx.closePath();
      const sg = nx < 0 ? 1 : -1, g = ctx.createLinearGradient(b[0] + nx * sg * w / 2, b[1] + ny * sg * w / 2, b[0] - nx * sg * w / 2, b[1] - ny * sg * w / 2); g.addColorStop(0, A.shade(SKIN, -0.1)); g.addColorStop(0.35, A.shade(SKIN, 0.14)); g.addColorStop(0.72, SKIN); g.addColorStop(1, A.shade(SKIN, -0.26));
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = LW; ctx.stroke();
      /* cutele de la încheieturile degetului și perna din vârf */
      ctx.strokeStyle = 'rgba(170,100,70,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (const k of (f === F[4] ? [0.5] : [0.36, 0.66])) { const qx = b[0] + dx * k, qy = b[1] + dy * k, hw = w * 0.36; ctx.moveTo(qx + nx * hw, qy + ny * hw); ctx.quadraticCurveTo(qx + ux * 3, qy + uy * 3, qx - nx * hw, qy - ny * hw); } ctx.stroke();
      ctx.fillStyle = 'rgba(255,236,220,0.35)'; ctx.beginPath(); ctx.ellipse(tp[0] - ux * rt * 0.4, tp[1] - uy * rt * 0.4, rt * 0.55, rt * 0.8, ang + Math.PI / 2, 0, TAU); ctx.fill();
    }
    /* palma */
    const palm = [[-80, -30], [-44, -52], [10, -58], [58, -50], [80, -16], [88, 34], [76, 86], [54, 122], [-54, 122], [-74, 84], [-84, 26]].map((q) => P(q[0], q[1]));
    ctx.beginPath(); A.smoothPath(ctx, palm, true, 0.45); ctx.fillStyle = lit(cx - 90, cx + 90); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = LW; ctx.stroke();
    ctx.save(); ctx.clip();
    /* pernițele palmei (lumină) și adâncitura din mijloc (umbră) */
    let q = P(46, 50); ctx.fillStyle = 'rgba(255,236,220,0.17)'; ctx.beginPath(); ctx.ellipse(q[0], q[1], 30, 46, s * 0.35, 0, TAU); ctx.fill(); q = P(-52, 62); ctx.beginPath(); ctx.ellipse(q[0], q[1], 24, 44, s * -0.15, 0, TAU); ctx.fill();
    q = P(-4, 30); const hg = ctx.createRadialGradient(q[0], q[1], 4, q[0], q[1], 50); hg.addColorStop(0, 'rgba(150,84,60,0.22)'); hg.addColorStop(1, 'rgba(150,84,60,0)'); ctx.fillStyle = hg; ctx.fillRect(cx - 100, cy - 70, 200, 200);
    ctx.restore();
    /* liniile din palmă */
    ctx.strokeStyle = 'rgba(170,100,70,0.55)'; ctx.lineWidth = 2;
    const crease = (a, c, b) => { const pa = P(a[0], a[1]), pc = P(c[0], c[1]), pb = P(b[0], b[1]); ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.quadraticCurveTo(pc[0], pc[1], pb[0], pb[1]); ctx.stroke(); };
    crease([-66, -6], [-10, -24], [50, -34]); crease([-58, 26], [0, 22], [62, -14]); crease([58, -18], [4, 20], [10, 104]);
    ctx.lineWidth = 1.5; crease([-46, 116], [0, 110], [46, 116]);
    ctx.restore();
  }
  defineModule({
    id: 'immune', title: 'Microbii și apărarea corpului', sub: 'De ce ne spălăm pe mâini și cum ne apără corpul',
    start: function (api) {
      const ctx = api.ctx; let mode = 'hands', st = 0, washing = 0, round = 0;
      const rm = api.row(''), bs = {};
      [['hands', '🧼 Mâinile'], ['fight', '⚔️ Bătălia din corp'], ['vaccine', '💉 Vaccinul']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rh = api.row(''), rf = api.row(''), rv = api.row('');
      api.button(rh, '🧼 Spală pe mâini (20 de secunde)', () => { washing = 0.001; });
      api.button(rh, '🖐️ Murdărește mâinile', () => { washing = 0; dirty(); });
      api.button(rf, '🦠 Câțiva microbi', () => { addGerms(6); });
      api.button(rf, '🦠🦠🦠 Foarte mulți microbi', () => { addGerms(45); sickSaid = false; if (vax) api.say('<b>Au intrat foarte mulți microbi</b>, dar corpul e <b>vaccinat</b>! Globulele albe îi recunosc pe loc, fac repede o mulțime de anticorpi, iar corpul trimite întăriri. Microbii nu apucă să se înmulțească: <b>nici nu te îmbolnăvești</b>, sau treci ușor prin boală. 💪'); else api.say('<b>Au intrat foarte mulți microbi!</b> Ei se <b>înmulțesc</b> repede, iar globulele albe nu mai fac față: fiecare luptă cu prea mulți deodată și unele <b>mor</b> în luptă. Corpul face globule noi, dar nu destul de repede…'); });
      api.button(rf, '💊 Medicamentul doctorului', () => { med = 8; pill = { t: 0 }; mol.length = 0; api.say('<b>Doctorul</b> a dat un medicament. Pentru microbii numiți <b>bacterii</b>, un <b>antibiotic</b> îi oprește să se mai înmulțească și îi omoară, iar globulele albe pot termina treaba. (La viruși, antibioticul nu ajută: acolo corpul are nevoie de odihnă, iar uneori de alte medicamente sau de vaccin, dinainte.) Medicamentele se iau <b>doar</b> când le dă doctorul!'); });
      const bvx = api.button(rf, '💉 Corp vaccinat', () => { vax = !vax; bvx.classList.toggle('on', vax); bvx.innerHTML = vax ? '💉 Vaccinat ✅' : '💉 Corp vaccinat'; if (vax) { sickSaid = false; newCells(3, true); vaxT = 0; } api.say(vax ? '<b>💉 Corpul e vaccinat!</b> Vaccinul i-a arătat dinainte corpului cum arată microbul. Acum globulele albe îl <b>recunosc imediat</b>: pornesc mai repede, fac <b>mult mai mulți anticorpi</b>, iar corpul trimite repede globule noi, pentru că își <b>amintește</b> dușmanul. Încearcă acum cu <b>Foarte mulți microbi</b>!' : 'Corpul nu mai e vaccinat: globulele albe trebuie să învețe singure cum arată microbul, și le ia mai mult timp.'); });
      api.button(rf, '⟲ De la capăt', () => { fg.length = 0; abs.length = 0; cells.length = 0; newCells(3); addGerms(5); med = 0; pill = null; mol.length = 0; sickSaid = false; });
      api.button(rv, '▶ Prima întâlnire', () => { round = 1; st = 0; resetV(); api.say('<b>Prima dată</b> când microbul intră, corpul nu-l cunoaște. Îi trebuie <b>câteva zile</b> să facă „cheile” potrivite (anticorpii). Între timp, microbii se înmulțesc și tu ești bolnav. 🤒'); });
      api.button(rv, '💉 Cu vaccin', () => { round = 2; st = 0; resetV(); api.say('<b>Vaccinul</b> îi arată corpului o „poză” a microbului, fără să te îmbolnăvească. Corpul învață și își <b>amintește</b>. Când vine microbul adevărat, anticorpii sunt <b>gata imediat</b> și îl prind înainte să se înmulțească! 💪'); });
      const MSG = { hands: 'Microbii sunt viețuitoare <b>atât de mici</b> încât nu le vezi cu ochiul liber. Ei stau peste tot: pe mâini, pe jucării, pe clanțe. Unii ne pot îmbolnăvi. <b>Săpunul</b> îi desprinde de piele, iar apa îi spală. Apasă butonul ca să speli mâinile!', fight: 'Dacă un microb intră în corp, îl așteaptă armata: <b>globulele albe</b>. Unele îl înghit, altele fac <b>anticorpi</b> (ca niște cleștișori în formă de Y) care se lipesc de microbi și îi opresc.', vaccine: 'Cum ne ajută un <b>vaccin</b>? Compară cele două întâlniri cu același microb: prima fără vaccin, a doua cu vaccin.' };
      function setMode(m) { mode = m; st = 0; for (const k in bs) bs[k].classList.toggle('on', k === m); rh.style.display = m === 'hands' ? '' : 'none'; rf.style.display = m === 'fight' ? '' : 'none'; rv.style.display = m === 'vaccine' ? '' : 'none'; api.say(MSG[m]); if (m === 'fight') { fg.length = 0; addGerms(5); } if (m === 'vaccine') { round = 0; resetV(); } api.layout(); }
      const hg = []; function dirty() { hg.length = 0; for (let i = 0; i < 28; i++) hg.push({ x: 320 + Math.random() * 360, y: 180 + Math.random() * 300, c: ['#5ac85a', '#ff8a3a', '#b46ae8', '#3ac8c8'][i % 4], r: 9 + Math.random() * 6, a: 1, vy: 0 }); } dirty();
      const fg = [], cells = [], abs = []; let med = 0, sickSaid = false, spawnT = 0, vax = false, pill = null, mol = [], vaxT = 99;
      function newCells(n, edge) { for (let i = 0; i < n; i++) cells.push({ x: edge ? 20 : 200 + i * 300, y: edge ? 150 + Math.random() * 350 : 250 + (i % 2) * 200, vx: edge ? 60 : 0, vy: 0, hp: 1, die: 0, born: edge ? 0 : 1 }); }
      newCells(3);
      function addGerms(n) { for (let i = 0; i < n; i++) fg.push({ x: 60 + Math.random() * 120, y: 150 + Math.random() * 350, vx: 20 + Math.random() * 30, vy: (Math.random() - 0.5) * 30, hit: 0, dead: 0 }); }
      let vg = [], vab = [], hist = [];
      function resetV() { vg = [{ x: 200, y: 330, dead: 0 }]; vab = []; hist = []; }
      setMode('hands');
      return {
        frame: function (dt, t) {
          st += dt; A.scene(ctx, api.W, api.H, 'body');
          const v = mode === 'hands' ? mkView(api, [0, 0, 1000, 600], [240, 30, 520, 660]) : mode === 'fight' ? mkView(api, [0, 0, 1000, 600], [0, -104, 1000, 716]) : mkView(api, [0, 0, 1000, 600], [60, 30, 900, 540]);
          const N = v.N, ls = v.ls, lab = (s2, x, y, o) => A.label(ctx, s2, x, y, Object.assign({ size: ls, bg: A.LABEL_BG }, o || {}));
          ctx.save(); v.apply(ctx);
          if (mode === 'hands') {
            /* două mâini, cu palmele spre noi */
            hand(ctx, 380, 296, -1); hand(ctx, 620, 296, 1);
            if (washing > 0) {
              washing += dt / 6;
              /* clăbucii de săpun */
              for (let i = 0; i < 26; i++) { const a = i * 2.3 + t * 0.5, r = 30 + (i % 5) * 40; const x = 500 + Math.cos(a) * r * 1.8, y = 330 + Math.sin(a * 1.3) * r, br = 8 + (i % 4) * 6; ctx.fillStyle = 'rgba(214,236,255,0.22)'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, br, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, br * 0.62, Math.PI * 1.05, Math.PI * 1.4); ctx.stroke(); }
              /* apa care clătește */
              if (washing > 0.5) for (let i = 0; i < 30; i++) { const u = ((t * 0.9 + i / 30 + (i * 0.37) % 1) % 1), x = 300 + (i * 37) % 400; drop(ctx, x, 40 + u * 540, 4 + (i % 3), 'rgba(130,196,255,' + 0.6 * Math.sin(u * Math.PI) + ')'); }
              for (const g of hg) { if (washing > 0.3) { g.a = Math.max(0, g.a - dt * 0.3); g.vy += dt * 60; g.y += g.vy * dt * (washing > 0.5 ? 1 : 0.2); } }
              const secs = Math.min(20, Math.floor(washing * 20)); { const b = lab('     ' + secs + ' secunde', 500, N ? 56 : 44, { size: ls * 1.15 }), ix = b.x + ls * 1.05, iy = b.y + b.h / 2, ir = ls * 0.5; ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = ls * 0.16; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#7ad0ff'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(ix, iy, ir, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, washing)); ctx.stroke(); }
              if (washing >= 1) { washing = 0; api.say('<b>Gata, mâinile sunt curate!</b> ✨ Spală-te pe mâini <b>înainte să mănânci</b>, după ce mergi la toaletă și când vii de afară.'); }
            }
            for (const g of hg) if (g.a > 0.02 && g.y < 640) germ(ctx, g.x, g.y, g.r, t * 2 + g.x, g.c, true, g.a);
            const left = hg.filter((g) => g.a > 0.3).length; lab(left ? 'microbi pe mâini: ' + left : 'mâini curate!', 500, N ? 566 : 556, { size: ls * 1.1, color: left ? '#ffb0b8' : '#7dffb0' });
            if (N) { lab('(în realitate microbii sunt invizibili;', 500, 566 + ls * 2.1, { size: ls * 0.78, color: 'rgba(255,255,255,0.75)' }); lab('aici sunt măriți)', 500, 566 + ls * 3.7, { size: ls * 0.78, color: 'rgba(255,255,255,0.75)' }); } else lab('(în realitate microbii sunt invizibili; aici sunt măriți)', 500, 556 + ls * 2.1, { size: ls * 0.82, color: 'rgba(255,255,255,0.75)' });
          } else if (mode === 'fight') {
            /* interiorul unui vas de sânge, pe tot ecranul; în fundal trec globule roșii */
            { const p0 = v.inv(0, 0), p1 = v.inv(api.W, api.H), XL = Math.min(0, p0[0]) - 10, XR = Math.max(1000, p1[0]) + 10, YT = Math.min(0, p0[1]) - 10, YB = Math.max(600, p1[1]) + 10;
              const g0 = ctx.createRadialGradient(500, 300, 50, 500, 300, Math.max(560, (XR - XL) * 0.6)); g0.addColorStop(0, '#5a1a2a'); g0.addColorStop(1, '#250812'); ctx.fillStyle = g0; ctx.fillRect(XL, YT, XR - XL, YB - YT);
              const sp = rbcBg(), sw = XR - XL + 80, shh = YB - YT; ctx.save(); ctx.globalAlpha = 0.42;
              for (let i = 0; i < 44; i++) { const x = XL - 40 + ((i * 113 + t * 22) % sw + sw) % sw, y = YT + (i * 71.3) % shh + Math.sin(t * 0.5 + i) * 6, a = i * 1.3 + t * 0.25 * ((i % 3) - 1), sq = 0.45 + 0.55 * Math.abs(Math.cos(a * 1.3)), r = 15 + (i % 4) * 2; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, sq); ctx.drawImage(sp, -r, -r, r * 2, r * 2); ctx.restore(); }
              ctx.restore(); }
            const live = fg.filter((g) => !g.dead);
            if (med > 0) med -= dt;
            /* microbii se înmulțesc (mai încet decât îi pot prinde câteva globule, dar foarte mulți scapă de sub control) */
            if (med <= 0 && live.length < 140) for (const g of live) if (Math.random() < dt * 0.11) fg.push({ x: g.x + (Math.random() - 0.5) * 30, y: g.y + (Math.random() - 0.5) * 30, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 40, hit: 0, dead: 0, born: 0 });
            for (const g of fg) { g.born = Math.min(1, (g.born === undefined ? 1 : g.born) + dt * 2); if (g.dead) { g.dead += dt; continue; } g.x += g.vx * dt; g.y += g.vy * dt; if (g.y < 100 || g.y > 560) g.vy *= -1; if (g.x > 960) g.vx = -Math.abs(g.vx); if (g.x < 40) g.vx = Math.abs(g.vx); if (g.hit > 0.99) g.dead = 0.01; }
            /* corpul trimite globule albe noi, dar încet */
            spawnT += dt; const alive = cells.filter((c) => !c.die); if (spawnT > (vax ? 1.5 : 5) && alive.length < (vax ? 10 : 6)) { spawnT = 0; newCells(1, true); }
            for (const c of cells) {
              c.born = Math.min(1, c.born + dt); if (c.die) { c.die += dt * 0.7; continue; }
              const near = live.filter((g) => Math.hypot(g.x - c.x, g.y - c.y) < 80).length;
              if (near > 2) c.hp -= dt * (vax ? 0.015 : 0.045) * (near - 2); if (c.hp <= 0) { c.die = 0.01; continue; }
              c.hp = Math.min(1, c.hp + dt * 0.02);
              const learning = vax && vaxT > 1.3 && vaxT < 4.6; const tg = learning ? { x: 500 + Math.cos(cells.indexOf(c)) * 110, y: 320 + Math.sin(cells.indexOf(c)) * 80, fake: true } : live.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; const tx = tg ? tg.x : 500 + Math.sin(t * 0.3 + c.x) * 300, ty = tg ? tg.y : 320 + Math.cos(t * 0.4 + c.y) * 150; const d = Math.hypot(tx - c.x, ty - c.y) || 1; const spd = vax ? 120 : 70; c.vx = lerp(c.vx, (tx - c.x) / d * spd, dt * 1.5); c.vy = lerp(c.vy, (ty - c.y) / d * spd, dt * 1.5); c.x += c.vx * dt; c.y += c.vy * dt; if (tg && !tg.fake && d < 40) tg.hit = Math.min(1, tg.hit + dt * (vax ? 2.2 : 0.8)); if (tg && !tg.fake && Math.random() < dt * (vax ? 5 : 1.5)) abs.push({ x: c.x, y: c.y, tg: tg, a: Math.random() * TAU, stuck: false });
            }
            for (let i = abs.length - 1; i >= 0; i--) { const a = abs[i]; if (!a.tg || a.tg.dead > 0.5) { abs.splice(i, 1); continue; } const dx = a.tg.x - a.x, dy = a.tg.y - a.y, d = Math.hypot(dx, dy); if (d > 22) { a.x += dx / d * 160 * dt; a.y += dy / d * 160 * dt; } else { a.stuck = true; a.tg.hit = Math.min(1, a.tg.hit + dt * (vax ? 0.45 : 0.15)); a.x = a.tg.x - dx / d * 22; a.y = a.tg.y - dy / d * 22; } antibody(ctx, a.x, a.y, vax ? 11 : 9, Math.atan2(dy, dx) + Math.PI / 2, vax ? '#7ad0ff' : null); }
            if (abs.length > 200) abs.splice(0, abs.length - 200);
            for (let i = fg.length - 1; i >= 0; i--) { const g = fg[i]; if (g.dead > 1) { fg.splice(i, 1); continue; } { const mh = Math.min(1, g.medHit || 0), sh = mh > 0 ? Math.sin(t * 14 + i) * 2 * mh : 0; germ(ctx, g.x + sh, g.y, 18 * (g.dead ? 1 + g.dead * 0.6 : 1) * (0.4 + 0.6 * g.born), t * 2 + i, mh > 0 ? mixHex('#5ac85a', '#a0a0b0', mh) : '#5ac85a', true, g.dead ? 1 - g.dead : 1); if (g.dead && mh > 0) { ctx.strokeStyle = 'rgba(122,208,255,' + (1 - g.dead) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g.x, g.y, 18 + g.dead * 40, 0, TAU); ctx.stroke(); } } }
            /* 💊 animația medicamentului: capsula vine, se desface, moleculele caută microbii */
            if (pill) { pill.t += dt; const k = pill.t;
              if (k < 1.4) { const u = A.ease.inOut(k / 1.4), px = lerp(80, 500, u), py = lerp(60, 320, u) - Math.sin(u * Math.PI) * 60; ctx.save(); ctx.translate(px, py); ctx.rotate(k * 3); if (N) ctx.scale(1.5, 1.5); capHalf(ctx, -1, '#ffffff'); capHalf(ctx, 1, '#3a8ee8'); ctx.strokeStyle = 'rgba(30,60,110,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 20); ctx.stroke(); ctx.restore(); lab('Medicamentul ajunge în sânge', 500, 130, { color: '#b0e0ff' }); }
              else { if (!pill.open) { pill.open = true; for (let i = 0; i < 120; i++) { const a = Math.random() * TAU, v = 80 + Math.random() * 260; mol.push({ x: 500, y: 320, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 8 + Math.random() * 3, a: Math.random() * TAU }); } } const f = clamp(1 - (k - 1.4) / 0.5, 0, 1); A.glow(ctx, 500, 320, 60 + (1 - f) * 160, '#7ad0ff', f * 0.4); for (const s2 of [-1, 1]) { ctx.save(); ctx.globalAlpha = f; ctx.translate(500 + s2 * (k - 1.4) * 160, 320 + (k - 1.4) * 60); ctx.rotate(s2 * (k - 1.4) * 5); if (N) ctx.scale(1.5, 1.5); ctx.translate(-s2 * 13, 0); capHalf(ctx, s2, s2 < 0 ? '#ffffff' : '#3a8ee8', true); ctx.restore(); } if (k > 2) pill = null; } }
            /* medicamentul continuă să vină cu sângele, cât timp lucrează */
            if (med > 0 && !pill && Math.random() < dt * 40) mol.push({ x: 50, y: 110 + Math.random() * 450, vx: 120 + Math.random() * 60, vy: (Math.random() - 0.5) * 40, life: 7, a: Math.random() * TAU });
            for (let i = mol.length - 1; i >= 0; i--) { const m = mol[i]; m.life -= dt; if (m.life <= 0) { mol.splice(i, 1); continue; }
              let best = null, bd = 260; for (const g of live) { const d = Math.hypot(g.x - m.x, g.y - m.y); if (d < bd) { bd = d; best = g; } }
              if (mol.length > 400) mol.splice(0, mol.length - 400);
              if (best) { m.vx = lerp(m.vx, (best.x - m.x) / (bd || 1) * 230, dt * 2.5); m.vy = lerp(m.vy, (best.y - m.y) / (bd || 1) * 230, dt * 2.5); if (bd < 18) { best.medHit = (best.medHit || 0) + 0.5; if (best.medHit >= 1) best.dead = 0.01; mol.splice(i, 1); continue; } }
              else { m.vx *= Math.exp(-dt); m.vy *= Math.exp(-dt); m.x += 25 * dt; }
              m.x += m.vx * dt; m.y += m.vy * dt; m.a += dt * 4; if (m.x < 40) m.vx = Math.abs(m.vx); if (m.x > 960) m.vx = -Math.abs(m.vx); if (m.y < 90) m.vy = Math.abs(m.vy); if (m.y > 570) m.vy = -Math.abs(m.vy);
              ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.globalAlpha = Math.min(1, m.life); ctx.fillStyle = '#ffffff'; A.roundRectPath(ctx, -7, -3.5, 7, 7, 3.5); ctx.fill(); ctx.fillStyle = '#4aa8ff'; A.roundRectPath(ctx, 0, -3.5, 7, 7, 3.5); ctx.fill(); ctx.restore(); }
            for (let i = cells.length - 1; i >= 0; i--) { const c = cells[i];
              if (c.die) { if (c.die > 1) { cells.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = 1 - c.die; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + i, r = 10 + c.die * 50, fr = 11 * (1 - c.die * 0.6); ctx.fillStyle = '#9a9cac'; A.blob(ctx, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, fr, 0, { amp: 0.25, points: 6, seed: k }); ctx.fill(); ctx.strokeStyle = '#6c6e80'; ctx.lineWidth = 1; ctx.stroke(); } ctx.restore(); continue; }
              const cr = 42 * (0.8 + 0.2 * c.hp);
              ctx.save(); ctx.globalAlpha = c.born; wbc(ctx, c.x, c.y, cr, t); if (vax) { ctx.strokeStyle = 'rgba(122,208,255,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(c.x, c.y, cr + 7, 0, TAU); ctx.stroke(); shieldIcon(ctx, c.x + 32, c.y + 30, 11); } ctx.restore();
              if (c.hp < 0.95) { A.meter(ctx, c.x - 30, c.y - 58, 60, 7, c.hp, c.hp > 0.5 ? '#4ade80' : c.hp > 0.25 ? '#ffb43d' : '#ff5a6a'); if (c.hp < 0.4) { drop(ctx, c.x + 36, c.y - 34, 4, 'rgba(130,200,255,0.9)'); drop(ctx, c.x + 46, c.y - 20, 3, 'rgba(130,200,255,0.8)'); } }
            }
            const nG = fg.filter((g) => !g.dead).length, nW = cells.filter((c) => !c.die).length;
            const sick = nG > 60 || (nW === 0 && nG > 0);
            if (sick && !sickSaid) { sickSaid = true; api.say('<b>🤒 Corpul nu mai face față singur!</b> Microbii sunt prea mulți și se înmulțesc mai repede decât îi pot prinde globulele albe, iar multe globule au murit în luptă. Acum ești <b>bolnav</b>: ai febră și te simți rău. E momentul să mergi la <b>doctor</b>. Apasă <b>Medicamentul doctorului</b>.'); }
            /* 💉 animația vaccinului: seringa, apoi „poza” microbului pe care o învață globulele albe */
            if (vax && vaxT < 5.5) { vaxT += dt; const k = vaxT;
              if (k < 1.6) { const sx = lerp(1050, 760, A.ease.out(clamp(k / 0.6, 0, 1))), sy = 170, push = clamp((k - 0.6) / 0.8, 0, 1);
                ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.5); if (N) ctx.scale(1.4, 1.4); syringe(ctx, A.ease.inOut(push)); ctx.restore();
                for (let i = 0; i < 10; i++) { const u = ((k * 1.5 + i / 10) % 1); if (push > 0.05) drop(ctx, sx - 70 - u * 200 + Math.sin(i) * 20, sy + 40 + u * 120 + Math.cos(i) * 20, 4.5, 'rgba(122,208,255,' + (1 - u) + ')'); }
                lab('Vaccinul intră în corp', 500, 130, { color: '#b0e0ff' }); }
              else if (k < 5.5) { const a = clamp((k - 1.6) / 0.4, 0, 1) * clamp((5.5 - k) / 0.6, 0, 1), ps = N ? 1.7 : 1;
                /* „poza” microbului: un afiș prins cu o pioneză */
                ctx.save(); ctx.globalAlpha = a; ctx.translate(500, 320); ctx.rotate(Math.sin(k * 2) * 0.04); ctx.scale(ps, ps); ctx.fillStyle = 'rgba(0,0,0,0.3)'; A.roundRectPath(ctx, -76, -89, 160, 190, 10); ctx.fill(); const pg = ctx.createLinearGradient(-80, -95, 80, 95); pg.addColorStop(0, '#fbf3dc'); pg.addColorStop(1, '#e6d6b0'); ctx.fillStyle = pg; A.roundRectPath(ctx, -80, -95, 160, 190, 10); ctx.fill(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.stroke();
                A.text(ctx, 'ATENȚIE!', 0, -72, { size: 18, color: '#8a2a1a', halo: false }); germ(ctx, 0, 0, 32, k, '#5ac85a', true, a); A.text(ctx, 'acesta e microbul', 0, 72, { size: 14, color: '#5a3a1a', halo: false }); A.sphere(ctx, 0, -93, 6, '#d8394f', { rim: false }); ctx.restore();
                for (const c of cells) if (!c.die && Math.hypot(c.x - 500, c.y - 320) < 200 && k > 2.6) bulbIcon(ctx, c.x, c.y - 70 + Math.sin(k * 3 + c.x) * 2, 13);
                lab('Globulele albe învață cum arată microbul și își amintesc', 500, N ? 100 : 130, { color: '#b0e0ff', size: N ? ls * 0.8 : ls }); }
            }
            /* numărătoarea și starea luptei */
            const status = sick && !(med > 0) ? 'Corpul are nevoie de ajutor!' : med > 0 && nG ? 'Medicamentul lucrează…' : nG ? (nG > 20 ? 'Microbii se înmulțesc!' : 'Globulele albe luptă') : 'Corpul a câștigat!', scol = sick ? '#ff8a9a' : nG ? '#ffe08a' : '#7dffb0';
            if (N) {
              A.text(ctx, status, 500, -74, { size: ls * 1.15, color: scol });
              germ(ctx, 150, -26, ls * 0.42, 0, '#5ac85a', false); A.text(ctx, 'microbi: ' + nG, 150 + ls * 0.9, -26, { size: ls, color: '#b0ffb0', align: 'left' });
              wbc(ctx, 540, -26, ls * 0.5, 0); A.text(ctx, 'globule albe: ' + nW, 540 + ls * 0.9, -26, { size: ls, align: 'left' }); if (vax) shieldIcon(ctx, 965, -26, ls * 0.5);
              lab('Y = anticorpi', 840, 570, { color: '#ffe08a', size: ls * 0.85 });
            } else {
              A.panel(ctx, 30, 20, 250, 76, { r: 12 }); germ(ctx, 62, 44, 8, 0, '#5ac85a', false); A.text(ctx, 'microbi: ' + nG, 84, 44, { size: 17, color: '#b0ffb0', align: 'left' }); wbc(ctx, 62, 72, 10, 0); A.text(ctx, 'globule albe: ' + nW, 84, 72, { size: 17, align: 'left' }); if (vax) shieldIcon(ctx, 256, 72, 10);
              lab('Y = anticorpi', 860, 560, { color: '#ffe08a' });
              A.text(ctx, status, 600, 58, { size: 22, color: scol });
            }
            if (cells[0] && !cells[0].die) lab('globulă albă', cells[0].x, cells[0].y - (N ? 86 : 72), { size: N ? ls * 0.85 : ls * 0.94 });
          } else {
            /* două „cronologii”: microbi în timp */
            const x0 = 120, x1 = 900, y0 = 140, y1 = 470;
            A.card(ctx, 40, 62, 920, N ? 520 : 470);
            ctx.strokeStyle = 'rgba(29,51,45,0.1)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const x = lerp(x0, x1, i / 20); ctx.moveTo(x, y0 - 10); ctx.lineTo(x, y1); } for (let i = 0; i < 9; i++) { const y = lerp(y1, y0, i / 8); ctx.moveTo(x0, y); ctx.lineTo(x1, y); } ctx.stroke();
            { const ys = lerp(y1, y0, 0.35); ctx.fillStyle = 'rgba(226,90,70,0.14)'; ctx.fillRect(x0, y0 - 10, x1 - x0, ys - y0 + 10); ctx.fillStyle = 'rgba(80,170,110,0.13)'; ctx.fillRect(x0, ys, x1 - x0, y1 - ys); }
            ctx.strokeStyle = '#1d332d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, y0 - 20); ctx.lineTo(x0, y1); ctx.lineTo(x1 + 20, y1); ctx.stroke();
            A.text(ctx, 'câți microbi', x0 + (N ? 60 : 0), y0 - 40, { size: ls * 0.94 }); A.text(ctx, 'zile', x1 + (N ? 0 : 44), y1 + (N ? ls * 2.2 : 26), { size: ls * 0.94 }); A.arrow(ctx, x1 + 4, y1, x1 + 24, y1, { color: '#1d332d', width: 2 });
            for (let d = 0; d <= 10; d += (N ? 2 : 1)) A.text(ctx, String(d), lerp(x0, x1, d / 10), y1 + (N ? ls * 0.9 : 26), { size: ls * 0.82, color: 'rgba(255,255,255,0.7)' });
            const curve = (k, vac) => { if (vac) return Math.exp(-Math.pow((k - 0.06) / 0.05, 2)) * 0.1 + (k < 0.06 ? k / 0.06 * 0.1 : 0) * 0; return Math.exp(-Math.pow((k - 0.45) / 0.18, 2)); };
            const dur = 8, k = round ? clamp(st / dur, 0, 1) : 0;
            const drawC = (vac, col, kk) => { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 100 * kk; i++) { const u = i / 100, y = vac ? Math.min(0.12, Math.exp(-Math.pow((u - 0.08) / 0.05, 2)) * 0.12) : curve(u); ctx.lineTo(lerp(x0, x1, u), lerp(y1, y0, y)); } ctx.stroke(); };
            if (round >= 1) drawC(false, '#d8342f', round === 1 ? k : 1);
            if (round === 2) drawC(true, '#2c8a55', k);
            ctx.strokeStyle = '#c47a14'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(x0, lerp(y1, y0, 0.35)); ctx.lineTo(x1, lerp(y1, y0, 0.35)); ctx.stroke(); ctx.setLineDash([]); A.text(ctx, 'peste linie: ești bolnav', x1 - (N ? 150 : 90), lerp(y1, y0, 0.35) - ls * 0.9, { size: ls * 0.88, color: '#ffe08a' });
            if (round >= 1) { const b = lab('     fără vaccin', lerp(x0, x1, 0.45), y0 - 10, { size: ls * 0.94, color: '#ffb0b8' }); dotIcon(ctx, b.x + ls * 0.8, b.y + b.h / 2, ls * 0.36, '#ff5a6a'); }
            if (round === 2) { const b = lab('     cu vaccin: prins imediat!', lerp(x0, x1, N ? 0.34 : 0.25), lerp(y1, y0, 0.2) - 6, { size: ls * 0.94, color: '#b0ffcc' }); dotIcon(ctx, b.x + ls * 0.8, b.y + b.h / 2, ls * 0.36, '#4ade80'); }
            if (!round) { const syr = [500, 205]; ctx.save(); ctx.translate(syr[0], syr[1]); ctx.rotate(-0.5); ctx.fillStyle = '#8fa39c'; ctx.fillRect(-150, -2, 52, 4); A.roundRectPath(ctx, -100, -20, 150, 40, 5); ctx.fillStyle = '#eaf4f1'; ctx.fill(); ctx.fillStyle = '#6cc39a'; ctx.fillRect(-96, -16, 84, 32); ctx.strokeStyle = '#1d332d'; ctx.lineWidth = 2.4; A.roundRectPath(ctx, -100, -20, 150, 40, 5); ctx.stroke(); ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 6; i++) { ctx.moveTo(-84 + i * 20, -20); ctx.lineTo(-84 + i * 20, -11); } ctx.stroke(); ctx.fillStyle = '#c5322d'; ctx.fillRect(-14, -16, 9, 32); ctx.fillStyle = '#7c8f88'; ctx.fillRect(-5, -4, 92, 8); ctx.fillStyle = '#c5322d'; ctx.fillRect(84, -24, 11, 48); ctx.restore(); }
            if (!round) { if (N) { A.text(ctx, 'Apasă „Prima întâlnire”,', 500, 280, { size: ls }); A.text(ctx, 'apoi „Cu vaccin”', 500, 280 + ls * 1.4, { size: ls }); } else A.text(ctx, 'Apasă „Prima întâlnire”, apoi „Cu vaccin”', 500, 300, { size: ls * 1.1 }); }
            /* scenă mică: microb + anticorpi */
            const bx = 760, by = 250; if (round) { const fast = round === 2, ready = fast ? 0.1 : 0.4; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t, kk = clamp((k - ready) / 0.2, 0, 1); antibody(ctx, bx + Math.cos(a) * lerp(90, 34, kk), by + Math.sin(a) * lerp(90, 34, kk), 13, a - Math.PI / 2); } germ(ctx, bx, by, 22, t * 2, '#5ac85a', true, k > ready + 0.25 ? clamp(1 - (k - ready - 0.25) * 3, 0, 1) : 1); }
          }
          ctx.restore();
        }
      };
    }
  });
})();
