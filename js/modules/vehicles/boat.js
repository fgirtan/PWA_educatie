/* Modul: Vaporul și submarinul — de ce plutesc lucrurile */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  /* obiecte: densitate față de apă (<1 plutește) */
  const OBJ = [
    { k: 'rock', n: '🪨 Piatră', d: 2.6, w: 70, h: 50, t: 'Piatra e <b>mai grea decât apa</b> pe care o împinge la o parte, așa că se scufundă.' },
    { k: 'wood', n: '🪵 Lemn', d: 0.6, w: 120, h: 40, t: 'Lemnul e <b>mai ușor decât apa</b>: plutește. Apa îl împinge în sus mai tare decât îl trage greutatea în jos.' },
    { k: 'ball', n: '⚫ Bilă de fier', d: 7.8, w: 46, h: 46, t: 'O bilă de fier se duce la fund ca o piatră…' },
    { k: 'ship', n: '🚢 Vapor de fier', d: 0.45, w: 220, h: 70, t: '…dar dacă faci <b>din același fier</b> un vapor gol pe dinăuntru, plutește! Vaporul e mare și dă la o parte <b>multă apă</b>, iar apa îl împinge în sus cu o forță cât greutatea acelei ape. Asta a descoperit <b>Arhimede</b>, acum peste 2000 de ani.' },
    { k: 'duck', n: '🦆 Rățușcă de cauciuc', d: 0.15, w: 70, h: 60, t: 'Rățușca e plină de aer: plutește aproape toată deasupra apei.' }
  ];
  const outline = (ctx, col, w) => { ctx.strokeStyle = A.ink(col); ctx.lineWidth = w || 1.4; ctx.stroke(); };

  /* față mică: vesel dacă plutește, mirat dacă se duce la fund */
  function face(ctx, x, y, r, mood) {
    for (const q of [-1, 1]) { ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.ellipse(x + q * r * 0.55, y, r * 0.38, r * 0.46, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#35213f'; ctx.beginPath(); ctx.ellipse(x + q * r * 0.52, y + (mood === 'sad' ? r * 0.1 : 0), r * 0.2, r * 0.26, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#35213f'; ctx.lineWidth = r * 0.17; ctx.lineCap = 'round'; ctx.beginPath(); if (mood === 'sad') ctx.ellipse(x, y + r * 0.95, r * 0.17, r * 0.22, 0, 0, TAU); else ctx.arc(x, y + r * 0.5, r * 0.4, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  /* ---------- obiectele (desenate în jurul originii, la mărimea din OBJ) ---------- */
  const DRAW = {
    rock: function (ctx) {
      A.cut(ctx, [[-36, 6], [-31, -13], [-13, -25], [11, -24], [30, -13], [36, 4], [28, 20], [6, 25], [-20, 23]], '#9a8fa6', { t: 0.25, line: '#35213f', lw: 2.4 });
      A.cut(ctx, [[-31, -13], [-13, -25], [11, -24], [2, -14], [-16, -8]], '#c6bccd', { t: 0.15, line: '#35213f', lw: 1.5 });
      ctx.fillStyle = '#6fa35c'; for (const [x, y, r] of [[22, 15, 5], [28, 9, 4], [15, 20, 4]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } face(ctx, 0, 3, 11, 'sad');
    },
    wood: function (ctx) {
      A.cut(ctx, (c) => A.roundRectPath(c, -60, -20, 116, 40, 15), '#b8773c', { box: [-60, -20, 20, 26], line: '#35213f', lw: 2.4 });
      ctx.strokeStyle = '#7a4520'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); for (const [x, y, l] of [[-46, -12, 22], [-10, -14, 30], [-50, 12, 26], [0, 13, 28]]) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y + 2.5, x + l, y); } ctx.stroke();
      A.cut(ctx, [[-34, -19], [-38, -33], [-29, -35], [-25, -19]], '#b8773c', { t: 0.1, line: '#35213f', lw: 2 }); A.cut(ctx, [[-35, -33], [-26, -46], [-14, -44], [-20, -34]], '#7fae56', { line: '#35213f', lw: 1.8 });
      A.cut(ctx, (c) => c.ellipse(53, 0, 9.5, 20, 0, 0, TAU), '#f2cf8a', { box: [44, -20, 62, 20], line: '#35213f', lw: 2.2 }); ctx.strokeStyle = '#b8773c'; ctx.lineWidth = 1.6; for (const k of [0.66, 0.34]) { ctx.beginPath(); ctx.ellipse(53, 0, 9.5 * k, 20 * k, 0, 0, TAU); ctx.stroke(); }
      face(ctx, -4, 0, 11, 'happy');
    },
    ball: function (ctx) {
      A.cut(ctx, (c) => c.arc(0, 0, 23, 0, TAU), '#5b6a86', { box: [-23, -23, 14, 23], line: '#35213f', lw: 2.4 });
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI * 1.1, Math.PI * 1.4); ctx.stroke(); face(ctx, 2, 1, 10, 'sad');
    },
    ship: function (ctx) {
      const INK = '#3a2440', rr = (x, y, w, h, r, col) => { A.roundRectPath(ctx, x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); A.grainFill(ctx, x, y, x + w * 0.4, y + h * 1.4, { dark: 0.26, light: 0.3 }); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke(); };
      /* coșurile */
      for (const fx of [4, 30]) { rr(fx, -92, 17, 46, 2, '#f0634a'); ctx.fillStyle = '#fff3d6'; ctx.fillRect(fx + 1, -82, 15, 8); ctx.fillStyle = INK; ctx.fillRect(fx - 1.5, -94, 20, 5); }
      /* catarg cu steaguri */
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(78, -22); ctx.lineTo(78, -84); ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(78, -82); ctx.quadraticCurveTo(62, -70, 47, -84); ctx.moveTo(78, -82); ctx.quadraticCurveTo(96, -52, 108, -24); ctx.stroke();
      for (const [x, y, c] of [[70, -77, '#ffc23d'], [60, -76, '#3f9a94'], [85, -71, '#f0634a'], [93, -56, '#ffc23d'], [101, -40, '#5a86c9']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 8); ctx.fill(); }
      /* punțile: cabina căpitanului, apoi două rânduri de hublouri */
      rr(-62, -46, 126, 26, 3, '#fff3d6'); rr(-54, -66, 52, 22, 3, '#ffe2a6'); rr(-60, -71, 64, 6, 3, '#f0634a');
      ctx.fillStyle = '#bfeaf6'; A.roundRectPath(ctx, -49, -62, 42, 15, 3); ctx.fill(); ctx.save(); ctx.clip(); window.People.head(ctx, -34, -51, 8, 0, { age: 'adult', look: [-0.6, 0], eyes: 1, hair: '#4a2530' }); ctx.fillStyle = '#fff8e6'; ctx.fillRect(-43, -62, 18, 5); ctx.fillStyle = '#26406e'; ctx.fillRect(-44, -58, 20, 3); ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.4; A.roundRectPath(ctx, -49, -62, 42, 15, 3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20, -62); ctx.lineTo(-20, -47); ctx.stroke();
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-49 + i * 20, -33, 5, 0, TAU); ctx.fillStyle = '#7fc8de'; ctx.fill(); ctx.stroke(); }
      /* coca: turcoaz sus, roșu sub linia apei */
      const hull = () => { ctx.beginPath(); ctx.moveTo(-112, -28); ctx.quadraticCurveTo(-90, -20, -62, -20); ctx.lineTo(112, -20); ctx.quadraticCurveTo(108, 12, 86, 35); ctx.lineTo(-84, 35); ctx.quadraticCurveTo(-104, 10, -112, -28); ctx.closePath(); };
      hull(); ctx.fillStyle = '#2f8a94'; ctx.fill(); ctx.save(); ctx.clip();
      ctx.fillStyle = '#d9483a'; ctx.fillRect(-116, 15, 232, 22); ctx.fillStyle = '#fff3d6'; ctx.fillRect(-116, 11, 232, 5); ctx.fillStyle = '#4fb0b4'; ctx.fillRect(-116, -30, 232, 15);
      hull(); A.grainFill(ctx, -60, -28, 60, 40, { dark: 0.36, light: 0.26 });
      ctx.fillStyle = '#1e5a66'; for (let x = -92; x < 104; x += 16) { ctx.beginPath(); ctx.arc(x, 3, 1.6, 0, TAU); ctx.fill(); } ctx.restore();
      hull(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      /* ancora și colacii */
      ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-86, -13); ctx.lineTo(-86, 2); ctx.moveTo(-91, -8); ctx.lineTo(-81, -8); ctx.moveTo(-93, -3); ctx.quadraticCurveTo(-86, 8, -79, -3); ctx.stroke();
      for (const x of [76, 92]) { ctx.lineWidth = 4; ctx.strokeStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(x, -7, 5, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#f0634a'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x, -7, 5, k * TAU / 4, k * TAU / 4 + 0.7); ctx.stroke(); } }
    },
    duck: function (ctx) {
      const L = '#9a4a14', lw = 1.8;
      /* corp cu coada ridicată, aripă, cap mare, cioc desfăcut */
      A.cut(ctx, [[-38, -12], [-27, -3], [-10, -3], [8, -4], [24, 2], [32, 13], [23, 26], [0, 30], [-22, 27], [-34, 12]], '#ffcb2e', { line: L, lw: lw });
      ctx.fillStyle = '#f7a823'; ctx.beginPath(); ctx.moveTo(-22, 6); ctx.bezierCurveTo(-8, -2, 10, 2, 12, 11); ctx.quadraticCurveTo(6, 13, 4, 17); ctx.quadraticCurveTo(-2, 16, -5, 20); ctx.quadraticCurveTo(-20, 20, -22, 6); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -31); ctx.quadraticCurveTo(0, -42, 8, -43); ctx.quadraticCurveTo(7, -37, 12, -33); ctx.fillStyle = '#ffcb2e'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(12, -15, 18.5, 0, TAU); ctx.fillStyle = '#ffd84a'; ctx.fill(); A.grainFill(ctx, 0, -32, 26, 4, { dark: 0.3, light: 0.4 }); ctx.lineWidth = lw; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(25, -15); ctx.quadraticCurveTo(38, -20, 44, -13); ctx.quadraticCurveTo(36, -9, 40, -5); ctx.quadraticCurveTo(30, -2, 24, -8); ctx.closePath(); ctx.fillStyle = '#f0634a'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(26, -11); ctx.lineTo(39, -11); ctx.stroke();
      ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.ellipse(18, -20, 6, 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a2440'; ctx.beginPath(); ctx.ellipse(19.5, -19.5, 3.6, 4.6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(18.3, -21.4, 1.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff9d5c'; ctx.beginPath(); ctx.ellipse(8, -8, 4.5, 3, 0, 0, TAU); ctx.fill();
    }
  };

  /* ---------- submarinul, în secțiune (centrul în origine, prova spre stânga) ---------- */
  const HULL = [[-170, 0], [-161, -24], [-122, -38], [-40, -40], [60, -38], [130, -23], [167, -7], [167, 7], [130, 23], [60, 38], [-40, 40], [-122, 38], [-161, 24]];
  const TANKS = [-116, 78];
  function submarine(ctx, t, ballast) {
    const hc = '#f5b52e';
    /* elicea */
    ctx.save(); ctx.translate(176, 0);
    for (let i = 0; i < 3; i++) { const a = t * 8 + i * TAU / 3, c = Math.cos(a); ctx.fillStyle = c > 0 ? '#d1a552' : '#9a7430'; ctx.beginPath(); ctx.ellipse(0, Math.sin(a) * 15, 4.5, Math.abs(c) * 15 + 2.5, 0, 0, TAU); ctx.fill(); }
    A.cylinder(ctx, -10, -5, 14, 10, '#b08a44'); ctx.restore();
    /* cârme */
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(112, s * 26); ctx.lineTo(146, s * 54); ctx.lineTo(160, s * 52); ctx.lineTo(158, s * 10); ctx.closePath(); A.volumeFill(ctx, 0, -54, 0, 54, '#e8542f', { hi: 0.2, lo: 0.3 }); outline(ctx, '#e8542f', 2); }
    /* periscop, antenă, turn */
    A.cylinder(ctx, -3, -116, 6, 36, '#8a93a8', true); A.roundRectPath(ctx, -3, -119, 17, 8, 3); ctx.fillStyle = '#8a93a8'; ctx.fill(); outline(ctx, '#8a93a8', 1); ctx.fillStyle = '#bfe6ff'; ctx.fillRect(10, -117.5, 3, 5);
    ctx.strokeStyle = '#8a93a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(18, -84); ctx.lineTo(18, -106); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40, -34); ctx.lineTo(-36, -74); ctx.quadraticCurveTo(-34, -85, -22, -85); ctx.lineTo(24, -85); ctx.quadraticCurveTo(36, -84, 38, -72); ctx.lineTo(44, -34); ctx.closePath();
    A.volumeFill(ctx, 0, -86, 0, -30, hc, { hi: 0.32, lo: 0.25 }); outline(ctx, hc);
    A.roundRectPath(ctx, -62, -66, 24, 6, 3); ctx.fillStyle = '#e8542f'; ctx.fill(); A.roundRectPath(ctx, -34, -84, 68, 8, 4); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -59, 15, 0, TAU); ctx.fillStyle = '#bfeaf6'; ctx.fill(); ctx.save(); ctx.clip(); window.People.head(ctx, 0, -55, 11, t, { age: 'child', hair: '#4a2530', look: [-0.7, 0.1] }); ctx.restore(); ctx.beginPath(); ctx.arc(0, -59, 15, 0, TAU); ctx.strokeStyle = '#8a4a1c'; ctx.lineWidth = 3.4; ctx.stroke();
    /* coca */
    const hull = () => { ctx.beginPath(); A.smoothPath(ctx, HULL, true, 0.5); };
    hull(); const g = ctx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, '#ffd257'); g.addColorStop(0.45, hc); g.addColorStop(1, '#d98a1e'); ctx.fillStyle = g; ctx.fill();
    /* interiorul (peretele e „tăiat”, ca să vedem înăuntru) */
    ctx.save(); hull(); ctx.clip();
    A.roundRectPath(ctx, -150, -30, 268, 60, 24); ctx.fillStyle = '#26406e'; ctx.fill();
    /* camera echipajului */
    A.roundRectPath(ctx, -80, -25, 122, 50, 6); const rg = ctx.createLinearGradient(0, -25, 0, 25); rg.addColorStop(0, '#f3ead4'); rg.addColorStop(1, '#cfc2a2'); ctx.fillStyle = rg; ctx.fill();
    ctx.fillStyle = '#7d7868'; ctx.fillRect(-80, 11, 122, 14); ctx.fillStyle = '#5a5648'; for (let i = 0; i < 7; i++) ctx.fillRect(-76 + i * 17, 14, 13, 9);
    ctx.fillStyle = '#8a8676'; ctx.fillRect(-80, 9, 122, 3);
    /* periscopul coboară în camera de comandă; scară, pupitru, paturi */
    A.cylinder(ctx, -2.5, -40, 5, 38, '#9aa3b6', true); ctx.strokeStyle = '#5b6577'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-7, -3); ctx.lineTo(7, -3); ctx.stroke();
    ctx.strokeStyle = '#8a7a58'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-22, 9); ctx.lineTo(-22, -34); ctx.moveTo(-14, 9); ctx.lineTo(-14, -34); for (let y = 4; y > -30; y -= 6) { ctx.moveTo(-22, y); ctx.lineTo(-14, y); } ctx.stroke();
    ctx.fillStyle = '#4a5464'; ctx.beginPath(); ctx.moveTo(14, 9); ctx.lineTo(16, -8); ctx.lineTo(34, -12); ctx.lineTo(36, 9); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#6fe0a0'; ctx.fillRect(19, -7, 7, 5); ctx.fillStyle = '#ffd166'; ctx.fillRect(28, -8, 4, 3); ctx.fillStyle = '#ff7a6a'; ctx.fillRect(28, -3, 4, 3);
    for (const by of [-12, 2]) { ctx.fillStyle = '#6a7fa8'; A.roundRectPath(ctx, -76, by, 36, 5, 2); ctx.fill(); ctx.fillStyle = '#f4f4f0'; A.roundRectPath(ctx, -75, by - 3, 9, 4, 2); ctx.fill(); }
    /* echipajul: unul doarme, unul stă la pupitru */
    window.People.head(ctx, -70, -18, 6, t, { age: 'adult', hair: '#a8562a', eyes: 0, seed: 3 });
    ctx.fillStyle = '#e8542f'; A.roundRectPath(ctx, -5, -4, 13, 14, 5); ctx.fill(); window.People.head(ctx, 1.5, -11, 8, t, { age: 'adult', hair: '#4a2530', look: [0.7, 0.3], seed: 5 });
    /* buteliile de aer comprimat */
    for (const [bx, dir] of [[-76, -1], [16, 1]]) { A.cylinder(ctx, bx, -23, 24, 7, '#e2b23c'); ctx.strokeStyle = '#b8c2d2'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(dir < 0 ? bx : bx + 24, -19.5); ctx.lineTo(dir < 0 ? -86 : 48, -19.5); ctx.stroke(); }
    /* motorul electric + axul elicei */
    A.cylinder(ctx, 144, -2.5, 30, 5, '#9aa3b6'); A.cylinder(ctx, 114, -11, 32, 22, '#7a8498'); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; for (let x = 120; x < 144; x += 5) { ctx.beginPath(); ctx.moveTo(x, -9); ctx.lineTo(x, 9); ctx.stroke(); }
    /* rezervoarele de balast: aer sus, apă jos */
    for (const tx of TANKS) {
      const tw = 62, th = 50, x0 = tx - tw / 2, y0 = -th / 2, wl = y0 + th * (1 - ballast);
      ctx.fillStyle = '#0c2440'; ctx.fillRect(tx - 6, th / 2 - 1, 12, 20);                              /* gura de jos */
      A.roundRectPath(ctx, x0, y0, tw, th, 9); ctx.fillStyle = '#e6eef6'; ctx.fill();
      ctx.save(); A.roundRectPath(ctx, x0, y0, tw, th, 9); ctx.clip();
      const wg = ctx.createLinearGradient(0, wl, 0, y0 + th); wg.addColorStop(0, '#4aa2ea'); wg.addColorStop(1, '#1c5cae'); ctx.fillStyle = wg;
      ctx.beginPath(); ctx.moveTo(x0, y0 + th); ctx.lineTo(x0, wl); for (let x = x0; x <= x0 + tw; x += 6) ctx.lineTo(x, wl + Math.sin(x * 0.3 + t * 2.5) * 0.9); ctx.lineTo(x0 + tw, y0 + th); ctx.closePath(); ctx.fill();
      if (ballast > 0.03) { ctx.strokeStyle = 'rgba(220,242,255,0.9)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let x = x0; x <= x0 + tw; x += 6) ctx.lineTo(x, wl + Math.sin(x * 0.3 + t * 2.5) * 0.9); ctx.stroke(); }
      ctx.restore();
      A.roundRectPath(ctx, x0, y0, tw, th, 9); ctx.strokeStyle = '#8f9bb0'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = '#8f9bb0'; ctx.fillRect(tx - 4, y0 - 12, 8, 12);                                   /* supapa de aer, sus */
    }
    ctx.restore();
    A.roundRectPath(ctx, -150, -30, 268, 60, 24); ctx.save(); hull(); ctx.clip(); ctx.strokeStyle = 'rgba(230,238,250,0.35)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
    /* luciu pe cocă + contur */
    ctx.save(); hull(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(-20, -39, 130, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
    hull(); ctx.strokeStyle = '#8a4a1c'; ctx.lineWidth = 2.6; ctx.stroke();
  }

  defineModule({
    id: 'boat', title: 'Vaporul și submarinul', sub: 'De ce plutește un vapor de fier și cum se scufundă un submarin',
    start: function (api) {
      let ctx = api.ctx; let mode = 'float', hoverT = -1, lastLevel = 330, items = [], ballast = 0.3, ballT = 0.3, depth = 0, dv = 0;
      const rm = api.row(''), bs = {};
      [['float', '🛁 Ce plutește?'], ['sub', '🌊 Submarinul']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rf = api.row(''), rs = api.row('');
      OBJ.forEach((o) => api.button(rf, o.n, () => { items.push({ o: o, x: 260 + (items.length % 4) * 140, y: null, vy: 0, a: 0 }); if (items.length > 5) items.shift(); api.say(o.t); }));
      api.button(rf, '🧹 Golește', () => { items = []; });
      const SUBT = (v) => v > 0.55 ? 'Submarinul e <b>mai greu</b> decât apa pe care o dă la o parte: <b>se scufundă</b>.' : v < 0.45 ? 'Submarinul e <b>mai ușor</b> decât apa pe care o dă la o parte: <b>urcă</b> spre suprafață.' : 'Greutatea e <b>cât împingerea apei</b>: submarinul <b>stă pe loc</b> în mijlocul apei, ca un pește.';
      const bsl = api.slider(rs, { label: 'Apă în rezervoare', min: 0, max: 100, step: 1, value: ballT * 100, fmt: (v) => v + '%' + (v > 55 ? ' ⬇️ coboară' : v < 45 ? ' ⬆️ urcă' : ' ⏸️ stă pe loc'), onInput: (v) => { hoverT = -1; ballT = v / 100; api.say('Tu controlezi rezervoarele! ' + SUBT(ballT)); } });
      const setB = (v, msg) => { hoverT = -1; ballT = v; bsl.set(v * 100); api.say(msg + ' ' + SUBT(v)); };
      api.button(rs, '💧 Umple cu apă', () => setB(1, 'Pompele bagă <b>apă de mare</b> în rezervoare.'));
      api.button(rs, '💨 Suflă aer', () => setB(0, 'Aerul comprimat împinge apa afară din rezervoare.'));
      api.button(rs, '⚖️ Pe jumătate', () => { hoverT = -1; setB(0.5, 'Rezervoarele sunt pe jumătate pline.'); });
      api.button(rs, '🫧 Stai sub apă', () => { hoverT = Math.max(depth, 0.45); api.say('Submarinul coboară puțin (bagă apă în rezervoare), apoi pompează exact cât trebuie ca să fie <b>la fel de greu ca apa</b> pe care o dă la o parte. Acum <b>stă pe loc sub apă</b>, ca un pește care plutește. Marinarii îi spun „flotabilitate neutră”.'); });
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rf.style.display = m === 'float' ? '' : 'none'; rs.style.display = m === 'sub' ? '' : 'none'; api.say(m === 'float' ? 'De ce unele lucruri plutesc și altele se scufundă? Nu contează doar cât de grele sunt, ci și <b>cât loc ocupă</b>. Aruncă obiecte în apă și urmărește <b>nivelul apei</b>!' : 'Submarinul poate să plutească la suprafață sau să meargă pe sub apă. Secretul: <b>rezervoarele</b> lui, pe care le umple cu apă sau cu aer.'); api.layout(); }
      const G = api.scena('vapor'), G2 = api.scena('submarin');
      setMode('float');
      const LB = (s, x, y, LS, o) => A.label(ctx, s, x, y, Object.assign({ size: LS, bg: A.LABEL_BG }, o || {}));

      /* ---------- bazinul de sticlă ---------- */
      function drawFloat(dt, t, LS, d3) {
        const x0 = 150, x1 = 850, y1 = 560, base = 330, top = 120, big = LS > 20;
        let disp = 0; for (const it of items) { const sub = it.o.d < 1 ? it.o.d * clamp(((it.y === null ? 0 : it.y + it.o.h / 2 - lastLevel) / it.o.h) / it.o.d, 0, 1) : clamp(((it.y === null ? lastLevel - it.o.h / 2 : it.y) + it.o.h / 2 - lastLevel) / it.o.h, 0, 1); disp += sub * it.o.w * it.o.h; }   // plutitorii dau la o parte cel mult cât cântăresc (fără buclă instabilă)
        const level = lastLevel = A.damp(lastLevel, base - disp / 700 * 3, 6, dt);
        const wave = (x) => level + Math.sin(x * 0.05 + t * 3) * 2;
        if (d3) ctx = api.gol;
        /* masa */
        { const g = ctx.createLinearGradient(0, 568, 0, 584); g.addColorStop(0, '#b98a58'); g.addColorStop(1, '#9a6e40'); ctx.fillStyle = g; ctx.fillRect(-900, 568, 2800, 16);
          const f = ctx.createLinearGradient(0, 584, 0, 640); f.addColorStop(0, '#6e4a28'); f.addColorStop(1, '#4a3018'); ctx.fillStyle = f; ctx.fillRect(-900, 584, 2800, 56);
          const sh = ctx.createLinearGradient(0, 640, 0, 720); sh.addColorStop(0, 'rgba(0,0,0,0.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sh; ctx.fillRect(-900, 640, 2800, 80);
          ctx.strokeStyle = 'rgba(70,44,20,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = -880; x < 1900; x += 190) { ctx.moveTo(x, 584); ctx.lineTo(x, 640); } ctx.stroke();
          ctx.fillStyle = 'rgba(255,230,190,0.25)'; ctx.fillRect(-900, 568, 2800, 2); A.groundShadow(ctx, 500, 577, 400, 9, 0.35); }
        /* peretele din spate + apa */
        ctx.fillStyle = 'rgba(170,205,240,0.05)'; ctx.fillRect(x0, top, x1 - x0, y1 - top);
        const wg = ctx.createLinearGradient(0, level, 0, y1); wg.addColorStop(0, 'rgba(104,192,240,0.52)'); wg.addColorStop(1, 'rgba(16,82,160,0.80)'); ctx.fillStyle = wg;
        ctx.beginPath(); ctx.moveTo(x0, y1); for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, wave(x)); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill();
        /* lumina care joacă pe fund */
        ctx.save(); ctx.beginPath(); ctx.rect(x0, level, x1 - x0, y1 - level); ctx.clip(); ctx.lineCap = 'round';
        for (let j = 0; j < 4; j++) { ctx.strokeStyle = 'rgba(190,236,255,' + (0.13 - j * 0.025) + ')'; ctx.lineWidth = 3.5; ctx.beginPath(); for (let x = x0; x <= x1; x += 18) ctx.lineTo(x, y1 - 7 - j * 8 + Math.sin(x * 0.035 + t * 0.9 + j * 2.1) * 3.2 + Math.sin(x * 0.011 - t * 0.5) * 2); ctx.stroke(); }
        for (let j = 0; j < 5; j++) { const sx = x0 + 60 + j * 150 + Math.sin(t * 0.3 + j) * 14, g = ctx.createLinearGradient(0, level, 0, y1); g.addColorStop(0, 'rgba(210,240,255,0.10)'); g.addColorStop(1, 'rgba(210,240,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx, level); ctx.lineTo(sx + 46, level); ctx.lineTo(sx - 30, y1); ctx.lineTo(sx - 96, y1); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        /* obiectele */
        const arrows = [];
        for (const it of items) {
          const o = it.o;
          if (it.y === null) it.y = level - o.h / 2;                      // pus ușor pe apă, fără să cadă de sus
          /* fără sărituri: plutitorii coboară lin până la linia lor de plutire, cele grele se lasă încet la fund */
          const floor = y1 - 4 - o.h / 2, eq = o.d < 1 ? level - o.h / 2 + o.h * o.d : floor;
          if (o.d < 1) it.y = A.damp(it.y, eq, 1.6, dt); else it.y = Math.min(floor, it.y + dt * 70);
          const sub = clamp((it.y + o.h / 2 - level) / o.h, 0, 1);
          it.a = sub > 0 && sub < 1 ? Math.sin(t * 1.2 + it.x) * 0.02 : 0;
          if (it.y + o.h / 2 >= y1 - 5) A.groundShadow(ctx, it.x, y1 - 3, o.w * 0.5, 4, 0.3);
          ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.a); ctx.lineJoin = 'round'; DRAW[o.k](ctx); ctx.restore();
          { const V = o.w * o.h / 100, up = Math.round(sub * V), wt = Math.round(o.d * V); arrows.push({ x: it.x + o.w / 2 + 16, y: it.y, up: up, wt: wt, floats: o.d < 1, bottom: it.y >= floor - 1 }); }
        }
        /* apa din fața obiectelor: partea scufundată se vede albăstruie */
        ctx.fillStyle = 'rgba(40,128,210,0.20)'; ctx.beginPath(); ctx.moveTo(x0, y1); for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, wave(x)); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill();
        { const g = ctx.createLinearGradient(0, level, 0, level + 12); g.addColorStop(0, 'rgba(214,242,255,0.5)'); g.addColorStop(1, 'rgba(214,242,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, level + 12); for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, wave(x)); ctx.lineTo(x1, level + 12); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = 'rgba(238,250,255,0.92)'; ctx.lineWidth = 2.4; ctx.beginPath(); for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, wave(x)); ctx.stroke();
        /* sticla: pereți groși, fund, reflexe, gradații */
        for (const gx of [x0 - 9, x1]) { const g = ctx.createLinearGradient(gx, 0, gx + 9, 0); g.addColorStop(0, 'rgba(214,240,246,0.60)'); g.addColorStop(0.5, 'rgba(140,196,214,0.28)'); g.addColorStop(1, 'rgba(226,246,250,0.55)'); ctx.fillStyle = g; ctx.fillRect(gx, top - 8, 9, y1 - top + 17); }
        { const g = ctx.createLinearGradient(0, y1, 0, y1 + 9); g.addColorStop(0, 'rgba(226,246,250,0.55)'); g.addColorStop(1, 'rgba(130,186,206,0.35)'); ctx.fillStyle = g; ctx.fillRect(x0, y1, x1 - x0, 9); }
        ctx.strokeStyle = 'rgba(222,242,255,0.6)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0 - 9, top - 8); ctx.lineTo(x0 - 9, y1 + 9); ctx.lineTo(x1 + 9, y1 + 9); ctx.lineTo(x1 + 9, top - 8); ctx.moveTo(x0, top - 8); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, top - 8); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.rect(x0, top - 8, x1 - x0, y1 - top + 8); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.055)';
        for (const [rx, rw] of [[x0 + 70, 70], [x0 + 160, 22], [x1 - 150, 40]]) { ctx.beginPath(); ctx.moveTo(rx + 110, top - 8); ctx.lineTo(rx + 110 + rw, top - 8); ctx.lineTo(rx + rw - 40, y1); ctx.lineTo(rx - 40, y1); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let y = y1 - 20, i = 1; y > top + 6; y -= 20, i++) { ctx.moveTo(x1 - (i % 5 ? 9 : 16), y); ctx.lineTo(x1 - 1, y); } ctx.stroke();
        ctx = api.ctx;
        /* nivelul de la început + nivelul de acum */
        ctx.strokeStyle = '#ffe36a'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x1 - 46, base); ctx.lineTo(x1 + 30, base); ctx.stroke(); ctx.setLineDash([]);
        if (big) { LB('la început', 994, base + LS * 1.1, LS, { color: '#ffe36a', align: 'right' }); LB('nivelul apei', 994, level - LS * 1.2, LS, { align: 'right' }); }
        else { LB('la început', x1 + 36, base + (level < base - LS * 1.9 ? 0 : LS * 1.1), LS, { color: '#ffe36a', align: 'left' }); LB('nivelul apei', x1 + 36, Math.min(level, base) - LS * 1.4, LS, { align: 'left', tx: x1 + 4, ty: level }); }
        const AL = (v) => Math.min(130, 12 + v * 1.1);
        for (const a of arrows) {
          if (a.up > 0) A.arrow(ctx, a.x, a.y, a.x, a.y - AL(a.up), { color: '#7dffb0', width: 5 });
          A.arrow(ctx, a.x + 14, a.y, a.x + 14, a.y + AL(a.wt), { color: '#ff5a6a', width: 5 });
          const lx = a.x + 24, eq = a.floats && Math.abs(a.up - a.wt) <= 1;
          A.text(ctx, '⬆ ' + a.up, lx, a.y - 16, { size: LS * 0.95, color: '#b0ffcc', align: 'left' });
          A.text(ctx, '⬇ ' + a.wt, lx, a.y + 14, { size: LS * 0.95, color: '#ffb0b8', align: 'left' });
          A.text(ctx, eq ? '⚖️ egale: plutește' : a.up < a.wt ? (a.bottom ? (api.W < 560 ? 'la fund' : 'mai grea: la fund') : (api.W < 560 ? 'se scufundă' : 'mai grea: se scufundă')) : 'apa împinge mai tare', lx, a.y + 38, { size: LS * 0.8, color: '#fff', align: 'left' });
        }
        LB('⬆ verde = cât împinge apa în sus  ·  ⬇ roșu = greutatea', 500, top - 40 - LS * 0.4, LS, { color: '#fff' });
        if (!items.length) LB('Alege un obiect de jos ca să-l arunci în apă', 500, 235, LS);
      }

      /* ---------- marea și submarinul ---------- */
      const neutruSub = () => ballast >= 0.445 && ballast <= 0.555, densSub = () => neutruSub() ? 1 : lerp(0.9, 1.1, ballast);
      function pasSub(dt) {
        ballast = A.damp(ballast, ballT, 0.8, dt);
        /* pilot automat pentru „Stai sub apă”: coboară până la adâncimea aleasă, apoi echilibrează rezervoarele */
        if (hoverT >= 0) { const err = hoverT - depth; ballT = clamp(0.5 + err * 2.5 - dv * 1.5, 0.15, 0.85); bsl.set(Math.round(ballT * 100)); }
        /* zonă neutră 45–55%: greutatea = împingerea apei, submarinul rămâne pe loc (la orice adâncime) */
        const neutral = neutruSub(), dens = densSub(); dv += (dens - 1) * 120 * dt; dv *= Math.exp(-(neutral ? 3 : 1.2) * dt); depth = clamp(depth + dv * dt, 0, 1); if (depth <= 0 && dv < 0) dv = 0; if (depth >= 1 && dv > 0) dv = 0;
      }
      function drawSub(dt, t, LS) {
        pasSub(dt); const neutral = neutruSub(), dens = densSub();
        const sea = 180, wave = (x) => sea + Math.sin(x * 0.03 + t * 2) * 4 + Math.sin(x * 0.011 - t * 1.1) * 2.5;
        const floorY = (x) => 578 + Math.sin(x * 0.02) * 9 + Math.sin(x * 0.0073 + 2) * 7;
        A.cloud(ctx, 210, 70, 46, 0.85); A.cloud(ctx, 760, 46, 60, 0.8); A.cloud(ctx, -260, 40, 54, 0.8); A.cloud(ctx, 1290, 80, 50, 0.8);
        /* apa: lumina scade cu adâncimea */
        const sg = ctx.createLinearGradient(0, sea, 0, 640); sg.addColorStop(0, '#3ea4e0'); sg.addColorStop(0.35, '#1b6cb2'); sg.addColorStop(0.75, '#0c3c7a'); sg.addColorStop(1, '#06224e'); ctx.fillStyle = sg;
        ctx.beginPath(); ctx.moveTo(-900, 2800); for (let x = -900; x <= 1900; x += 14) ctx.lineTo(x, wave(x)); ctx.lineTo(1900, 2800); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 9; i++) { const x = -700 + i * 300 + Math.sin(t * 0.25 + i * 1.7) * 26, w = 60 + (i % 3) * 30, g = ctx.createLinearGradient(0, sea, 0, 500); g.addColorStop(0, 'rgba(200,240,255,0.16)'); g.addColorStop(1, 'rgba(200,240,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, sea + 4); ctx.lineTo(x + w, sea + 4); ctx.lineTo(x + w - 150, 500); ctx.lineTo(x - 210, 500); ctx.closePath(); ctx.fill(); }
        /* peștii */
        for (let i = 0; i < 6; i++) window.Creatures.draw('fish', ctx, ((i * 320 + t * 30 * (i % 2 ? 1 : -1)) % 2200 + 2200) % 2200 - 600, 300 + (i * 47) % 250, 40, t, { face: i % 2 ? 1 : -1, seed: i, color: ['#ffb43d', '#ff6a8a', '#7ad0ff'][i % 3] });
        /* fundul mării: nisip, pietre, plante */
        { ctx.beginPath(); ctx.moveTo(-900, 2800); for (let x = -900; x <= 1900; x += 40) ctx.lineTo(x, floorY(x)); ctx.lineTo(1900, 2800); ctx.closePath(); const g = ctx.createLinearGradient(0, 566, 0, 760); g.addColorStop(0, '#93987c'); g.addColorStop(1, '#465659'); ctx.fillStyle = g; ctx.fill();
          ctx.strokeStyle = 'rgba(70,66,48,0.35)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 60; i++) { const x = -860 + i * 46.3, y = floorY(x) + 10 + (i * 37) % 110 * (1 + (i % 4) * 0.6); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 4, x + 30, y); } ctx.stroke();
          for (const [rx, rr, sd] of [[60, 20, 1], [92, 12, 4], [640, 16, 2], [905, 24, 3], [-380, 22, 5], [1330, 20, 6]]) { const ry = floorY(rx) + 2; A.blob(ctx, rx, ry - rr * 0.45, rr, 0, { seed: sd, amp: 0.2, sx: 1.25, sy: 0.75 }); A.volumeFill(ctx, rx - rr, ry - rr, rx + rr, ry + rr * 0.4, '#6f7c84', { hi: 0.25, lo: 0.4 }); outline(ctx, '#6f7c84', 1.2); }
          const H = window.CreatureH;
          for (const [px, ph, nm, o] of [[18, 82, 'algae', { seed: 1 }], [262, 56, 'coral', { seed: 2 }], [836, 96, 'algae', { seed: 3 }], [960, 60, 'coral', { seed: 4, color: '#e88a6a' }], [-250, 90, 'algae', { seed: 5 }], [1210, 84, 'algae', { seed: 6 }], [-520, 58, 'coral', { seed: 7 }], [1480, 60, 'coral', { seed: 8 }]]) H(nm, ctx, px, floorY(px) + 3, ph, t, o); }
        /* submarinul */
        const sx = 500, sy = lerp(sea - 5, 510, depth) + (depth > 0.05 ? Math.sin(t * 1.3) * 2.5 : 0), SC = 1.2;
        A.groundShadow(ctx, sx, floorY(sx) + 6, 150 + depth * 40, 8, 0.1 + depth * 0.25);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(clamp(dv * 0.25, -0.05, 0.05)); ctx.scale(SC, SC); ctx.lineJoin = 'round'; submarine(ctx, t, ballast); ctx.restore();
        /* schimbul de apă și aer */
        if (Math.abs(ballast - ballT) > 0.02) {
          const blow = ballT < ballast;
          for (const tx of TANKS) {
            const px = sx + tx * SC;
            if (blow) { A.arrow(ctx, px, sy + 54, px, sy + 80, { color: 'rgba(170,220,255,0.95)', width: 3.5 }); for (let i = 0; i < 5; i++) { const u = (t * 1.3 + i / 5) % 1; ctx.fillStyle = 'rgba(170,220,255,' + (1 - u) * 0.8 + ')'; ctx.beginPath(); ctx.arc(px + Math.sin(i * 2.4) * (4 + u * 16), sy + 52 + u * 46, 3 + (i % 2), 0, TAU); ctx.fill(); } }
            else { A.arrow(ctx, px, sy + 82, px, sy + 56, { color: 'rgba(170,220,255,0.95)', width: 3.5 }); for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i / 6) % 1, by = sy - 52 - u * 130, r = 3 + (i % 3) + u * 2; if (by < wave(px) + 4) continue; ctx.fillStyle = 'rgba(255,255,255,' + (1 - u) * 0.3 + ')'; ctx.strokeStyle = 'rgba(255,255,255,' + (1 - u) * 0.85 + ')'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(px + Math.sin(i * 1.9 + t * 3) * (3 + u * 9), by, r, 0, TAU); ctx.fill(); ctx.stroke(); } }
          }
        }
        /* apa din față (linia de plutire) + valurile */
        { const g = ctx.createLinearGradient(0, sea, 0, sea + 80); g.addColorStop(0, 'rgba(60,160,225,0.34)'); g.addColorStop(1, 'rgba(60,160,225,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-900, sea + 80); for (let x = -900; x <= 1900; x += 14) ctx.lineTo(x, wave(x)); ctx.lineTo(1900, sea + 80); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); for (let x = -900; x <= 1900; x += 14) ctx.lineTo(x, wave(x)); ctx.stroke();
        ctx.strokeStyle = 'rgba(220,244,255,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -900; x <= 1900; x += 14) ctx.lineTo(x, wave(x) + 6); ctx.stroke();
        /* forțe + etichete */
        A.arrow(ctx, sx + 240, sy, sx + 240, sy - 50, { color: '#7dffb0', width: 4.5 }); A.arrow(ctx, sx + 270, sy, sx + 270, sy + 50 * dens, { color: '#ff5a6a', width: 4.5 });
        A.text(ctx, 'apa împinge: 100', Math.min(sx + 240, 990 - LS * 4.6), sy - 62 - LS * 0.5, { size: LS, color: '#b0ffcc' }); A.text(ctx, 'greutatea: ' + Math.round(dens * 100), Math.min(sx + 280, 990 - LS * 3), sy + 56 * dens + LS * 0.8, { size: LS, color: '#ffb0b8' });
        LB('rezervoare: ' + Math.round(ballast * 100) + '% apă', sx - 20, sy + 56 + LS * 1.3, LS);
        if (neutral && depth > 0.05 && Math.abs(dv) < 0.02) LB('🫧 stă pe loc sub apă', sx - 20, sy - 90 - LS, LS * 1.05, { color: '#b0ffcc' });
        LB('Adâncime: ' + Math.round(depth * 300) + ' m', 14, sea + 26 + LS, LS * 1.05, { align: 'left' });
      }

      /* submarinul 3D: aceeași fizică; camera merge după el */
      function sub3D(dt) {
        pasSub(dt);
        const dens = densSub();
        if (!G2.desen(dt, (c) => { c.stare({ y: -0.05 - depth * 15, vy: -dv * 15, fill: ballast, tf: ballT, g: dens }); return { pas: 5, v: [-0.45, 0.05, 31, 0, 0.6, 0] }; })) return false;
        if (!G2.ok) return true;
        const U = api.unit, F = A.labelSize(U), c = G2.ctl;
        G2.eticheta('apa împinge: 100', c.loc(0.6, 5, 0), 0.34, 0.06, { color: '#b0ffcc' }); G2.eticheta('greutatea: ' + Math.round(dens * 100), c.loc(0.6, -4.2, 0), 0.34, -0.06, { color: '#ffb0b8' });
        G2.eticheta('rezervoare: ' + Math.round(ballast * 100) + '% apă', c.loc(-4.2, -1.2, 1.3), -0.2, -0.26);
        if (neutruSub() && depth > 0.05 && Math.abs(dv) < 0.02) A.label(ctx, '🫧 stă pe loc sub apă', api.cx, api.cy - U * 0.86, { size: F * 1.1, bg: A.LABEL_BG, color: '#b0ffcc' });
        A.label(ctx, 'Adâncime: ' + Math.round(depth * 300) + ' m', 14, api.cy - U * 0.9, { size: F * 1.05, bg: A.LABEL_BG, align: 'left' });
        return true;
      }
      return {
        frame: function (dt, t) {
          if (mode === 'sub' && sub3D(dt)) return;
          const v = window.Fit(api, 1000, 600);
          const d3 = mode === 'float' && G.desen(dt, (c) => { c.bazin(items, (300 - lastLevel) / 100); return { pas: 1, plan: { k: v.k * 100, x0: v.ox + 500 * v.k, y0: v.oy + 300 * v.k, d: 15, sus: 1.6 } }; });
          if (d3 && !G.ok) return;
          if (!d3) A.scene(ctx, api.W, api.H, mode === 'sub' ? 'day' : 'lab');
          ctx.save(); v.apply(ctx);
          const LS = Math.max(15, 13 / v.k);
          if (mode === 'float') drawFloat(dt, t, LS, d3); else drawSub(dt, t, LS);
          ctx.restore();
        }
      };
    }
  });
})();
