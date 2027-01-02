/* Modul: Constelațiile — desene pe cerul nopții */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  /* stelele: [x, y, strălucire 1..3, culoare] în coordonate 0..1 ale cerului */
  const C = [
    { id: 'uma', n: 'Carul Mare', e: '🐻', s: [[0.36, 0.42, 2.2], [0.40, 0.33, 2.4], [0.27, 0.46, 2], [0.29, 0.37, 1.6], [0.22, 0.36, 2.3], [0.15, 0.37, 2.2], [0.09, 0.43, 2.2]], l: [[0, 1], [1, 3], [3, 2], [2, 0], [3, 4], [4, 5], [5, 6]],
      t: 'Cele mai cunoscute 7 stele: arată ca un <b>car cu oiște</b> (sau ca un polonic). Grecii vedeau în ele o <b>Ursoaică Mare</b>. Dacă prelungești marginea carului (cele 2 stele din față), ajungi la <b>Steaua Polară</b>, care arată mereu spre <b>Nord</b>. Marinarii o foloseau ca busolă!' },
    { id: 'umi', n: 'Carul Mic', e: '🐻', s: [[0.49, 0.12, 2.4, '#fff6d0'], [0.53, 0.16, 1.2], [0.56, 0.21, 1.2], [0.57, 0.27, 1.4], [0.63, 0.26, 1.2], [0.64, 0.32, 1.9], [0.58, 0.33, 1.7]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
      t: 'Un car mai mic, mai greu de văzut. La capătul oiștii lui e <b>Steaua Polară</b>: ea stă aproape nemișcată, iar tot cerul pare să se învârtă în jurul ei.' },
    { id: 'cas', n: 'Casiopeea', e: '👑', s: [[0.70, 0.10, 1.9], [0.74, 0.16, 2], [0.78, 0.11, 2], [0.82, 0.17, 1.8], [0.87, 0.12, 1.7]], l: [[0, 1], [1, 2], [2, 3], [3, 4]],
      t: 'Cinci stele în formă de <b>W</b> (sau M). În poveștile grecești, Casiopeea era o <b>regină</b> care se lăuda că e cea mai frumoasă și a fost pusă pe cer, pe tronul ei.' },
    { id: 'ori', n: 'Orion, vânătorul', e: '🏹', s: [[0.70, 0.58, 3, '#ffb27a'], [0.80, 0.59, 2.2], [0.735, 0.70, 2], [0.755, 0.69, 2.1], [0.775, 0.68, 2], [0.715, 0.82, 1.9], [0.82, 0.80, 3, '#bcd6ff'], [0.75, 0.53, 1.3]], l: [[7, 0], [7, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]],
      t: '<b>Orion</b>, marele vânător, se vede iarna. Cele 3 stele la rând din mijloc sunt <b>Centura lui Orion</b>. Steaua roșiatică de sus e <b>Betelgeuse</b>, o stea uriașă, iar cea albastră de jos e <b>Rigel</b>.' },
    { id: 'leo', n: 'Leul', e: '🦁', s: [[0.20, 0.80, 2.6], [0.21, 0.73, 1.5], [0.24, 0.68, 2.1], [0.28, 0.66, 1.5], [0.30, 0.70, 1.4], [0.36, 0.72, 1.6], [0.44, 0.77, 2], [0.36, 0.79, 1.5]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7], [7, 0]],
      t: 'Un <b>leu</b> culcat. Coama lui arată ca un semn de întrebare întors. Steaua cea mai strălucitoare, <b>Regulus</b>, înseamnă „micul rege”. Se vede primăvara.' },
    { id: 'cyg', n: 'Lebăda', e: '🦢', s: [[0.12, 0.06, 2.4], [0.12, 0.15, 1.8], [0.12, 0.28, 1.6, '#ffd890'], [0.05, 0.13, 1.5], [0.19, 0.18, 1.5]], l: [[0, 1], [1, 2], [3, 1], [1, 4]],
      t: 'O <b>lebădă</b> care zboară cu aripile întinse, de-a lungul <b>Căii Lactee</b>. Se mai numește și „Crucea Nordului”. Se vede vara.' },
    { id: 'sco', n: 'Scorpionul', e: '🦂', s: [[0.47, 0.70, 1.5], [0.45, 0.75, 1.6], [0.46, 0.80, 1.4], [0.50, 0.82, 2.8, '#ff8a6a'], [0.53, 0.87, 1.6], [0.56, 0.91, 1.6], [0.60, 0.92, 1.6], [0.63, 0.89, 1.8], [0.62, 0.85, 1.6]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
      t: 'Un <b>scorpion</b> cu coada încârligată. În mijloc strălucește <b>Antares</b>, o stea roșie uriașă. Vara, la noi, se vede jos, aproape de orizont.' }
  ];

  /* siluetele constelațiilor, în aceleași coordonate ca stelele (0..1), ca să se rotească odată cu cerul */
  const FIG = {
    uma: { col: '#c98a5a', tail: [[0.27, 0.40], [0.22, 0.36], [0.15, 0.37], [0.09, 0.43]], tw: 0.05, body: [[0.27, 0.35], [0.33, 0.30], [0.40, 0.29], [0.445, 0.315], [0.465, 0.285], [0.485, 0.31], [0.515, 0.345], [0.545, 0.385], [0.525, 0.415], [0.48, 0.42], [0.455, 0.45], [0.46, 0.545], [0.475, 0.58], [0.425, 0.585], [0.405, 0.495], [0.335, 0.495], [0.325, 0.56], [0.34, 0.595], [0.285, 0.595], [0.27, 0.51], [0.25, 0.42]], eye: [0.495, 0.36] },
    umi: { col: '#e0a95c', tail: [[0.49, 0.12], [0.53, 0.16], [0.56, 0.21], [0.575, 0.28]], tw: 0.03, body: [[0.565, 0.27], [0.60, 0.245], [0.64, 0.245], [0.655, 0.225], [0.67, 0.24], [0.695, 0.265], [0.70, 0.29], [0.67, 0.30], [0.655, 0.32], [0.66, 0.38], [0.63, 0.385], [0.62, 0.34], [0.60, 0.34], [0.597, 0.385], [0.565, 0.39], [0.562, 0.33]], eye: [0.677, 0.262] },
    cas: { col: '#f2b632', t: 0, body: [[0.69, 0.20], [0.70, 0.09], [0.74, 0.15], [0.782, 0.085], [0.822, 0.155], [0.872, 0.10], [0.885, 0.205]], gems: [[0.70, 0.085], [0.782, 0.08], [0.872, 0.095]], face: [0.787, 0.265, 0.055] },
    ori: { col: '#8f7be0', limbs: [[[0.705, 0.60], [0.66, 0.55], [0.665, 0.46]], [[0.665, 0.47], [0.645, 0.38]], [[0.80, 0.60], [0.855, 0.63], [0.875, 0.57]], [[0.735, 0.70], [0.725, 0.77], [0.715, 0.85]], [[0.775, 0.69], [0.80, 0.75], [0.82, 0.84]]], lw: 0.04, body: [[0.69, 0.575], [0.75, 0.565], [0.81, 0.575], [0.79, 0.64], [0.79, 0.735], [0.725, 0.745], [0.72, 0.65]], face: [0.75, 0.515, 0.032] },
    leo: { col: '#f2a13a', tail: [[0.45, 0.75], [0.495, 0.74], [0.50, 0.66]], tw: 0.018, body: [[0.23, 0.68], [0.32, 0.675], [0.42, 0.705], [0.47, 0.76], [0.47, 0.85], [0.435, 0.85], [0.43, 0.81], [0.34, 0.815], [0.28, 0.86], [0.17, 0.87], [0.165, 0.84], [0.215, 0.825], [0.20, 0.76]], mane: [0.24, 0.705, 0.075], face: [0.235, 0.71, 0.042] },
    cyg: { col: '#e6ecff', body: [[0.085, 0.035], [0.12, 0.05], [0.155, 0.035], [0.142, 0.10], [0.15, 0.115], [0.19, 0.095], [0.245, 0.11], [0.235, 0.15], [0.22, 0.155], [0.215, 0.19], [0.195, 0.19], [0.185, 0.215], [0.165, 0.20], [0.14, 0.195], [0.128, 0.235], [0.136, 0.275], [0.128, 0.305], [0.12, 0.34], [0.111, 0.305], [0.105, 0.275], [0.112, 0.235], [0.10, 0.195], [0.075, 0.19], [0.055, 0.20], [0.045, 0.175], [0.025, 0.17], [0.022, 0.14], [0.005, 0.12], [0.0, 0.08], [0.05, 0.075], [0.09, 0.105], [0.10, 0.09]], eye: [0.127, 0.283] },
    sco: { col: '#e8553c', tail: [[0.46, 0.78], [0.50, 0.82], [0.53, 0.87], [0.56, 0.91], [0.60, 0.92], [0.63, 0.89], [0.62, 0.85]], tw: 0.032, body: [[0.455, 0.70], [0.49, 0.74], [0.495, 0.80], [0.46, 0.83], [0.43, 0.80], [0.425, 0.74]], limbs: [[[0.44, 0.73], [0.41, 0.69], [0.425, 0.64]], [[0.48, 0.72], [0.50, 0.68], [0.485, 0.635]], [[0.43, 0.77], [0.39, 0.79]], [[0.435, 0.80], [0.40, 0.84]], [[0.49, 0.77], [0.525, 0.76]], [[0.495, 0.80], [0.535, 0.80]]], lw: 0.014, eye: [0.45, 0.725] }
  };
  function figure(c, q, P, sky) {
    const f = FIG[q.id]; if (!f) return; const S = Math.min(sky.w, sky.h * 1.4), M = (l) => l.map((p) => P(p[0], p[1])), stroke = (l, w) => { c.beginPath(); A.smoothPath(c, M(l), false); c.strokeStyle = f.col; c.lineWidth = w * S; c.stroke(); };
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; if (f.tail) stroke(f.tail, f.tw); if (f.limbs) f.limbs.forEach((l) => stroke(l, f.lw));
    if (f.mane) { const [x, y] = P(f.mane[0], f.mane[1]), r = f.mane[2] * S; c.fillStyle = '#b5542c'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.36, 0, TAU); c.fill(); } }
    A.cut(c, M(f.body), f.col, { t: f.t, dark: 0.45, light: 0.3 });
    if (f.gems) for (const g of f.gems) { const p = P(g[0], g[1]); c.fillStyle = '#e8553c'; c.beginPath(); c.arc(p[0], p[1], S * 0.014, 0, TAU); c.fill(); }
    if (f.face) { const p = P(f.face[0], f.face[1]), r = f.face[2] * S; c.fillStyle = q.id === 'leo' ? f.col : '#f0c09a'; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); c.fillStyle = c.strokeStyle = '#1a1030'; for (const s of [-1, 1]) { c.beginPath(); c.arc(p[0] + s * r * 0.36, p[1] - r * 0.1, r * 0.12, 0, TAU); c.fill(); } c.lineWidth = r * 0.1; c.beginPath(); c.arc(p[0], p[1] + r * 0.15, r * 0.32, 0.5, 2.64); c.stroke(); }
    if (f.eye) { const p = P(f.eye[0], f.eye[1]); c.fillStyle = '#1a1030'; c.beginPath(); c.arc(p[0], p[1], S * 0.006, 0, TAU); c.fill(); }
    c.restore();
  }

  /* satul noaptea: dealuri, biserică, ferestre aprinse și un copil cu telescopul */
  /* satul randat 3D, sub cer */
  function horizon3(ctx, W, H, hy, U) {
    const i = A.obImg('ist_noapte'); if (!i) return false;
    const r = i.height / i.width, w = Math.max(W, Math.min((H - hy) / (r * 0.36), W * 2.2)), h = w * r, x = w > W * 1.3 ? -w * 0.10 : (W - w) / 2, y = hy - h * 0.60;
    ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(i, x, y, w, h); if (y + h < H) { ctx.fillStyle = '#060a10'; ctx.fillRect(0, y + h - 1, W, H - y - h + 1); } ctx.restore(); return true;
  }
  function horizon(ctx, W, H, hy, U, FW, t) {
    if (A.REAL && A.ob && horizon3(ctx, W, H, hy, U, FW, t)) return;
    const s = U / 380, top = (x) => hy + Math.sin(x / s * 0.011) * 9 * s + Math.sin(x / s * 0.027 + 1) * 5 * s;
    { const g = ctx.createLinearGradient(0, hy - 150 * s, 0, hy + 10); g.addColorStop(0, 'rgba(92,110,190,0)'); g.addColorStop(1, 'rgba(120,120,190,0.3)'); ctx.fillStyle = g; ctx.fillRect(0, hy - 150 * s, W, 170 * s); }
    ctx.fillStyle = '#1b2547'; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 30; x += 30) ctx.lineTo(x, hy - (30 + 26 * Math.sin(x / s * 0.006 + 0.6) + 14 * Math.sin(x / s * 0.017)) * s); ctx.lineTo(W, H); ctx.fill();
    ctx.fillStyle = '#0c1228'; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, top(x)); ctx.lineTo(W, H); ctx.fill();
    const fir = (x, h) => { const y = top(x) + 4; ctx.beginPath(); ctx.moveTo(x, y - h); for (const [a, b] of [[0.13, 0.62], [0.07, 0.62], [0.2, 0.3], [0.1, 0.3], [0.26, 0]]) ctx.lineTo(x + a * h, y - b * h); for (const [a, b] of [[0.26, 0], [0.1, 0.3], [0.2, 0.3], [0.07, 0.62], [0.13, 0.62]]) ctx.lineTo(x - a * h, y - b * h); ctx.fill(); };
    for (let i = 0; i < 16; i++) { const x = (i * 211 + 30) * s % W; if (Math.abs(x - FW * 0.72) > 130 * s && Math.abs(x - FW * 0.24) > 70 * s) fir(x, (34 + (i * 37 % 30)) * s); }
    const lit = (x, y, w, h, k) => { ctx.fillStyle = 'rgba(255,' + (196 + Math.round(8 * Math.sin(t * 1.3 + k))) + ',104,0.95)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#0c1228'; ctx.fillRect(x + w * 0.44, y, w * 0.12, h); };
    const house = (x, w, k) => { const y = top(x) + 6 * s; ctx.fillStyle = '#0c1228'; ctx.fillRect(x - w / 2, y - w * 0.5, w, w * 0.5); ctx.beginPath(); ctx.moveTo(x - w * 0.64, y - w * 0.46); ctx.lineTo(x - w * 0.3, y - w * 0.92); ctx.lineTo(x + w * 0.3, y - w * 0.92); ctx.lineTo(x + w * 0.64, y - w * 0.46); ctx.fill(); ctx.fillRect(x + w * 0.16, y - w * 1.06, w * 0.1, w * 0.3); lit(x - w * 0.3, y - w * 0.36, w * 0.2, w * 0.2, k); if (k % 2) lit(x + w * 0.1, y - w * 0.36, w * 0.2, w * 0.2, k + 2); };
    const cx = FW * 0.72; house(cx - 84 * s, 42 * s, 1); house(cx - 34 * s, 36 * s, 2); house(cx + 72 * s, 44 * s, 3);
    { const y = top(cx) + 6 * s, h = 92 * s; ctx.fillStyle = '#0c1228'; ctx.fillRect(cx + 6 * s, y - h * 0.62, h * 0.18, h * 0.62); ctx.fillRect(cx + 14 * s, y - h * 0.34, h * 0.4, h * 0.34); ctx.beginPath(); ctx.moveTo(cx + 2 * s, y - h * 0.6); ctx.lineTo(cx + 6 * s + h * 0.09, y - h); ctx.lineTo(cx + 10 * s + h * 0.18, y - h * 0.6); ctx.fill(); ctx.fillRect(cx + 5.4 * s + h * 0.09, y - h * 1.1, 1.6 * s, h * 0.14); ctx.fillRect(cx + 2.4 * s + h * 0.09, y - h * 1.07, 7.4 * s, 1.6 * s); lit(cx + 11 * s, y - h * 0.5, 6 * s, 9 * s, 5); }
    /* copilul și telescopul */
    { const x = FW * 0.24, y = top(x) + 5 * s, h = 62 * s; ctx.save(); ctx.translate(x, y); ctx.fillStyle = ctx.strokeStyle = '#0c1228'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -h * 0.84, h * 0.14, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-h * 0.15, -h * 0.08); ctx.lineTo(-h * 0.1, -h * 0.68); ctx.lineTo(h * 0.1, -h * 0.68); ctx.lineTo(h * 0.17, -h * 0.08); ctx.fill(); ctx.lineWidth = h * 0.085; ctx.beginPath(); ctx.moveTo(-h * 0.07, -h * 0.1); ctx.lineTo(-h * 0.08, 0); ctx.moveTo(h * 0.08, -h * 0.1); ctx.lineTo(h * 0.08, 0); ctx.moveTo(h * 0.05, -h * 0.58); ctx.lineTo(h * 0.3, -h * 0.72); ctx.stroke(); ctx.beginPath(); ctx.arc(-h * 0.13, -h * 0.9, h * 0.06, 0, TAU); ctx.fill();
      const q = h * 0.56; ctx.lineWidth = h * 0.035; ctx.beginPath(); ctx.moveTo(q, -h * 0.84); ctx.lineTo(q - h * 0.2, 0); ctx.moveTo(q, -h * 0.84); ctx.lineTo(q + h * 0.2, 0); ctx.moveTo(q, -h * 0.84); ctx.lineTo(q + h * 0.02, -h * 0.02); ctx.stroke(); ctx.translate(q, -h * 0.88); ctx.rotate(-0.72); ctx.fillRect(-h * 0.5, -h * 0.05, h * 0.3, h * 0.1); ctx.fillRect(-h * 0.24, -h * 0.07, h * 0.7, h * 0.15); ctx.fillStyle = '#7f92d6'; ctx.fillRect(h * 0.4, -h * 0.085, h * 0.05, h * 0.18); ctx.restore(); }
  }
  defineModule({
    id: 'constellations', title: 'Constelațiile', sub: 'Desenele de pe cerul nopții',
    start: function (api) {
      const ctx = api.ctx; let sel = null, all = false, spin = false, ang = 0, figs = null, glowT = 0;
      const r1 = api.row(''), bs = {};
      C.forEach((c) => { bs[c.id] = api.button(r1, c.e + ' ' + c.n.split(',')[0], () => pick(c.id)); });
      const r2 = api.row('');
      const ba = api.button(r2, '✨ Toate desenele', () => { all = !all; ba.classList.toggle('on', all); });
      const bp = api.button(r2, '🧭 Steaua Polară', () => pick('pol'));
      const bsp = api.button(r2, '🔄 Cerul se învârte', () => { spin = !spin; bsp.classList.toggle('on', spin); });
      function pick(id) { sel = id; glowT = 0; for (const k in bs) bs[k].classList.toggle('on', k === id); bp.classList.toggle('on', id === 'pol'); if (id === 'pol') api.say('<b>Steaua Polară</b> stă mereu deasupra <b>Polului Nord</b>. Ca s-o găsești: pornește de la cele 2 stele din fața <b>Carului Mare</b> și mergi drept în sus. Dacă te uiți spre ea, în fața ta e <b>Nordul</b>!'); else { const c = C.find((q) => q.id === id); api.say('<b>' + c.e + ' ' + c.n + '.</b> ' + c.t); } }
      api.say('Oamenii de demult au unit stelele cu linii închipuite și au văzut în ele <b>animale, eroi și obiecte</b>. Așa au apărut <b>constelațiile</b>. Atinge o stea sau alege un desen de jos!');
      let sky = { x: 0, y: 0, w: 1, h: 1 };
      const padL = () => 8;
      const P = (x, y) => { const px = 0.49, py = 0.12, dx = x - px, dy = (y - py) * sky.h / sky.w, c = Math.cos(ang), s = Math.sin(ang); return [sky.x + (px + dx * c - dy * s) * sky.w, sky.y + (py * sky.h / sky.w + dx * s + dy * c) * sky.w]; };
      api.pointer({ down: (x, y) => { let best = null, bd = 30; for (const c of C) for (const st of c.s) { const p = P(st[0], st[1]), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = c.id; } } if (best) pick(best); } });
      let bgS = null;
      return {
        frame: function (dt, t) {
          if (spin) ang -= dt * 0.08; glowT += dt;
          const W = api.freeW, H = api.H, U = api.unit, L = padL();
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060a1e'); g.addColorStop(0.6, '#141a45'); g.addColorStop(1, '#3d3a72'); ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, H);
          const top = 10, bot = api.cy + api.freeH / 2 - 10; sky = { x: L, y: top, w: W - L - 10, h: bot - top };
          /* stele mărunte de fundal (se rotesc și ele) */
          if (!bgS) { let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; bgS = []; for (let i = 0; i < 380; i++) bgS.push([rnd() * 1.4 - 0.2, rnd() * 1.6 - 0.3, rnd()]); }
          for (const b of bgS) { const p = P(b[0], b[1]); ctx.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.5 * b[2] * (0.6 + 0.4 * Math.sin(t * 2 + b[2] * 30))) + ')'; ctx.fillRect(p[0], p[1], b[2] > 0.85 ? 1.8 : 1.1, b[2] > 0.85 ? 1.8 : 1.1); }
          /* Calea Lactee */
          ctx.save(); const m1 = P(0.0, 0.0), m2 = P(0.3, 1.0); const mg = ctx.createLinearGradient(m1[0], m1[1], m2[0], m2[1]); mg.addColorStop(0, 'rgba(180,190,255,0)'); mg.addColorStop(0.5, 'rgba(180,190,255,0.08)'); mg.addColorStop(1, 'rgba(180,190,255,0)'); ctx.strokeStyle = mg; ctx.lineWidth = sky.w * 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m1[0], m1[1]); ctx.lineTo(m2[0], m2[1]); ctx.stroke(); ctx.restore();
          /* desenele de demult: siluete decupate, în spatele stelelor */
          if (all || (sel && sel !== 'pol')) {
            if (!figs) figs = document.createElement('canvas'); const fw = Math.round(api.W), fh = Math.round(H); if (figs.width !== fw || figs.height !== fh) { figs.width = fw; figs.height = fh; }
            const fc = figs.getContext('2d'); fc.clearRect(0, 0, fw, fh); for (const q of C) if (all || sel === q.id) figure(fc, q, P, sky);
            ctx.save(); ctx.globalAlpha = (all ? 0.34 : 0.5) * clamp(glowT * 0.9, 0, 1); ctx.drawImage(figs, 0, 0); ctx.restore();
          }
          /* liniile */
          for (const c of C) {
            const on = all || sel === c.id, k = sel === c.id ? clamp(glowT * 1.2, 0, 1) : 1;
            if (on) { ctx.strokeStyle = sel === c.id ? 'rgba(255,214,110,0.85)' : 'rgba(150,180,255,0.45)'; ctx.lineWidth = sel === c.id ? 2.5 : 1.5; ctx.beginPath(); c.l.forEach(([a, b], i) => { if (i / c.l.length > k) return; const p = P(c.s[a][0], c.s[a][1]), q = P(c.s[b][0], c.s[b][1]); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }); ctx.stroke();
              let mx = 0, my = 0; c.s.forEach((s) => { const p = P(s[0], s[1]); mx += p[0]; my = Math.max(my, p[1]); }); mx /= c.s.length;
              A.label(ctx, c.e + ' ' + c.n.split(',')[0], mx, my + 22, { size: A.labelSize(U) * (sel === c.id ? 1 : 0.85), color: sel === c.id ? '#ffe08a' : '#cdd8ff' }); }
          }
          if (sel === 'pol') { const a = C[0].s[0], b = C[0].s[1], pa = P(a[0], a[1]), pb = P(b[0], b[1]), pp = P(0.49, 0.12); A.arrow(ctx, pa[0], pa[1], lerp(pa[0], pp[0], clamp(glowT * 0.7, 0, 0.92)), lerp(pa[1], pp[1], clamp(glowT * 0.7, 0, 0.92)), { color: '#7dffb0', width: 3, dash: [8, 6] }); ctx.strokeStyle = 'rgba(255,214,110,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); C[0].l.forEach(([i, j]) => { const p = P(C[0].s[i][0], C[0].s[i][1]), q = P(C[0].s[j][0], C[0].s[j][1]); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }); ctx.stroke(); A.label(ctx, 'Steaua Polară', pp[0], pp[1] - 24, { size: A.labelSize(U), color: '#fff6d0' }); }
          /* stelele principale */
          for (const c of C) for (const s of c.s) { const p = P(s[0], s[1]), r = s[2] * 1.3 * (0.9 + 0.1 * Math.sin(t * 3 + s[0] * 40)), col = s[3] || '#ffffff'; A.glow(ctx, p[0], p[1], r * 5, col, 0.35); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill(); }
          /* orizontul cu dealuri și copaci */
          const hy = api.cy + U * 0.8; horizon(ctx, api.W, H, hy, U, api.freeW, t);
          A.label(ctx, 'N ↑ (spre Steaua Polară)', L + (W - L) * 0.49, Math.max(hy + 22, Math.min(api.cy + U * 0.985, H - 16)), { size: A.fs(U, 0.032, 10), color: 'rgba(255,255,255,0.8)', bg: 'rgba(8,12,28,0.6)', border: false });
        }
      };
    }
  });
})();
