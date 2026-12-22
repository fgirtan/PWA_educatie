/* Microbii și mâinile murdare — cum intră microbii în corp (mâini, gură, nas, ochi, obiecte de pe jos),
   ce boli fac (burta, viermișorii, hepatita A și îngălbeneala, răceala, conjunctivita) și cum ne apărăm.
   Scris pentru un copil de 6 ani: microbi „personaje”, fără să sperie prea tare. Fără sunet. */
(function () {
  const H = Evo.H, S = (c, a) => Art.shade(c, a);
  const TAU = Math.PI * 2;

  /* ---------- personajele: microbii ---------- */
  function eyes(c, x, y, r, t, seed, angry) {
    const bl = ((t + seed * 1.7) % 3.3) < 0.13, lx = Math.sin(t * 0.9 + seed) * r * 0.08;
    for (const sd of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + sd * r * 0.32, y, r * 0.24, bl ? r * 0.04 : r * 0.27, 0, 0, TAU); c.fill(); if (!bl) { c.fillStyle = '#1a1420'; c.beginPath(); c.arc(x + sd * r * 0.32 + lx, y + r * 0.04, r * 0.12, 0, TAU); c.fill(); } }
    if (angry) { c.strokeStyle = '#1a1420'; c.lineWidth = Math.max(1, r * 0.09); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.55, y - r * 0.38); c.lineTo(x - r * 0.14, y - r * 0.24); c.moveTo(x + r * 0.55, y - r * 0.38); c.lineTo(x + r * 0.14, y - r * 0.24); c.stroke(); }
    c.strokeStyle = '#1a1420'; c.lineWidth = Math.max(1, r * 0.08); c.beginPath(); c.arc(x, y + r * 0.3, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  /* kind: 'bact' (bacterie verde), 'virus' (violet cu țepi), 'worm' (viermișor), 'egg' (ou de vierme), 'good' (microb prietenos) */
  function germ(c, x, y, r, t, kind, seed, o) {
    o = o || {}; seed = seed || 0; c.save(); c.translate(x, y); if (o.alpha !== undefined) c.globalAlpha = o.alpha; const wob = Math.sin(t * 3 + seed * 2.1);
    if (kind === 'virus') {
      c.rotate(t * 0.4 + seed); c.strokeStyle = '#7a3ab0'; c.lineWidth = r * 0.14; c.lineCap = 'round';
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); c.lineTo(Math.cos(a) * r * 1.28, Math.sin(a) * r * 1.28); c.stroke(); c.fillStyle = '#e05aa8'; c.beginPath(); c.arc(Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32, r * 0.15, 0, TAU); c.fill(); }
      c.rotate(-(t * 0.4 + seed));
      c.beginPath(); c.arc(0, 0, r, 0, TAU); const g = c.createRadialGradient(-r * 0.35, -r * 0.35, 0, 0, 0, r); g.addColorStop(0, '#c89af0'); g.addColorStop(1, '#7a3ab0'); c.fillStyle = g; c.fill(); c.strokeStyle = '#4a1a70'; c.lineWidth = Math.max(1, r * 0.07); c.stroke();
      eyes(c, 0, -r * 0.05, r, t, seed, true);
    } else if (kind === 'worm') {
      const n = 9, pts = []; for (let i = 0; i < n; i++) pts.push([(i - n / 2) * r * 0.42, Math.sin(t * 3 + i * 0.8 + seed) * r * 0.35]);
      c.strokeStyle = '#c87a8a'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = r * 0.62; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
      c.strokeStyle = '#f0b8c0'; c.lineWidth = r * 0.44; c.stroke();
      c.strokeStyle = 'rgba(160,80,100,0.5)'; c.lineWidth = Math.max(0.6, r * 0.05); for (let i = 1; i < n - 1; i++) { c.beginPath(); c.moveTo(pts[i][0], pts[i][1] - r * 0.2); c.lineTo(pts[i][0], pts[i][1] + r * 0.2); c.stroke(); }
      const h = pts[n - 1]; c.fillStyle = '#f0b8c0'; c.beginPath(); c.arc(h[0], h[1], r * 0.36, 0, TAU); c.fill(); eyes(c, h[0] + r * 0.05, h[1] - r * 0.05, r * 0.5, t, seed, false);
    } else if (kind === 'egg') {
      c.rotate(seed); c.beginPath(); c.ellipse(0, 0, r * 0.62, r, 0, 0, TAU); const g = c.createRadialGradient(-r * 0.2, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, '#fffbe8'); g.addColorStop(1, '#d8c890'); c.fillStyle = g; c.fill(); c.strokeStyle = '#a89860'; c.lineWidth = Math.max(0.8, r * 0.08); c.stroke();
      c.strokeStyle = 'rgba(200,120,140,0.7)'; c.lineWidth = r * 0.16; c.beginPath(); c.arc(0, 0, r * 0.35, 0.3, 4.6); c.stroke();
    } else {
      const good = kind === 'good', col = good ? '#5ac8f0' : '#7ac74a', dk = good ? '#2a7aa0' : '#3a7a1a';
      c.rotate(Math.sin(t * 0.7 + seed) * 0.3 + (o.rot || 0));
      c.strokeStyle = dk; c.lineWidth = Math.max(0.8, r * 0.08); c.lineCap = 'round'; for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) { c.beginPath(); c.moveTo(sd * r * 1.3, (j - 0.5) * r * 0.5); c.quadraticCurveTo(sd * r * 1.75, (j - 0.5) * r * 0.5 + wob * r * 0.3, sd * r * 2.1, (j - 0.5) * r * 0.8); c.stroke(); }
      c.beginPath(); Art.roundRectPath(c, -r * 1.4, -r * 0.78, r * 2.8, r * 1.56, r * 0.78); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, S(col, 0.3)); g.addColorStop(1, S(col, -0.2)); c.fillStyle = g; c.fill(); c.strokeStyle = dk; c.lineWidth = Math.max(1, r * 0.08); c.stroke();
      c.fillStyle = Art.rgba(dk, 0.35); for (const [px, py, pr] of [[-0.9, 0.3, 0.16], [0.95, -0.25, 0.14], [0.75, 0.38, 0.1]]) { c.beginPath(); c.arc(px * r, py * r, pr * r, 0, TAU); c.fill(); }
      eyes(c, 0, -r * 0.06, r, t, seed, !good);
    }
    c.restore();
  }
  /* „puf” când un microb e distrus */
  function pop(c, x, y, r, u) { c.strokeStyle = 'rgba(255,255,255,' + (1 - u) + ')'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * r * (0.6 + u), y + Math.sin(a) * r * (0.6 + u)); c.lineTo(x + Math.cos(a) * r * (1 + u * 1.6), y + Math.sin(a) * r * (1 + u * 1.6)); c.stroke(); } }
  /* lupa care arată ce nu se vede cu ochiul liber */
  function lens(c, x, y, r, k, inside) {
    c.save(); c.strokeStyle = '#6a4a2a'; c.lineWidth = r * 0.18; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + r * 0.72, y + r * 0.72); c.lineTo(x + r * 1.35, y + r * 1.35); c.stroke();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#f6f2e6'; c.fill(); c.save(); c.clip(); inside(c); c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.45, r * 0.4, r * 0.18, -0.6, 0, TAU); c.fill(); c.restore();
    c.lineWidth = r * 0.1; c.strokeStyle = '#3a3a44'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore();
  }
  /* o mână mare de desen animat (palma spre noi); dir = 1 degetele în sus */
  function hand(c, x, y, s, rot, o) {
    o = o || {}; c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
    const skin = o.skin || '#f0c09a', dk = S(skin, -0.35);
    c.beginPath(); c.moveTo(-30, 10); c.lineTo(-28, 60); c.lineTo(22, 60); c.lineTo(26, 10); c.closePath(); c.fillStyle = o.sleeve || '#e05a5a'; c.fill();
    c.fillStyle = skin; c.strokeStyle = dk; c.lineWidth = 2.2; c.lineJoin = 'round';
    const fingers = [[-22, -8, 9, 34, -0.12], [-7, -14, 9.5, 40, -0.03], [8, -12, 9.5, 38, 0.05], [22, -4, 8.5, 30, 0.14]];
    for (const [fx, fy, fw, fl, fa] of fingers) { c.save(); c.translate(fx, fy); c.rotate(fa); c.beginPath(); Art.roundRectPath(c, -fw / 2, -fl, fw, fl + 14, fw / 2); c.fill(); c.stroke(); c.fillStyle = o.dirty ? '#6a5a40' : '#f8dccc'; c.beginPath(); Art.roundRectPath(c, -fw * 0.32, -fl + 1.5, fw * 0.64, 6, 3); c.fill(); c.fillStyle = skin; c.restore(); }
    c.beginPath(); Art.roundRectPath(c, -30, -16, 58, 52, 20); c.fill(); c.stroke();
    c.save(); c.translate(-28, 14); c.rotate(-0.9); c.beginPath(); Art.roundRectPath(c, -5, -30, 11, 34, 5.5); c.fill(); c.stroke(); c.restore();
    c.strokeStyle = Art.rgba(dk, 0.5); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-18, 6); c.quadraticCurveTo(0, 14, 18, 2); c.moveTo(-14, 18); c.quadraticCurveTo(2, 22, 16, 14); c.stroke();
    if (o.dirty) { c.fillStyle = 'rgba(110,85,50,0.35)'; for (const [dx, dy, r] of [[-12, 4, 7], [10, 16, 6], [2, -4, 5], [-20, 24, 5]]) { c.beginPath(); c.arc(dx, dy, r, 0, TAU); c.fill(); } }
    c.restore();
  }
  /* fața mare a copilului (desen simplu, ca să putem colora pielea și albul ochilor) */
  function face(c, x, y, r, t, o) {
    o = o || {}; const skin = o.skin || '#f2c8a2', sclera = o.sclera || '#ffffff', mouth = o.mouth || 'smile';
    c.save(); c.translate(x, y);
    c.fillStyle = o.hair || '#5a3a22'; c.beginPath(); c.arc(0, -r * 0.08, r * 1.06, Math.PI * 1.02, Math.PI * 1.98); c.fill();
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * r * 0.98, r * 0.05, r * 0.16, r * 0.22, 0, 0, TAU); c.fillStyle = S(skin, -0.08); c.fill(); }
    c.beginPath(); c.ellipse(0, r * 0.05, r * 0.95, r, 0, 0, TAU); const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, S(skin, 0.12)); g.addColorStop(1, S(skin, -0.12)); c.fillStyle = g; c.fill(); c.strokeStyle = S(skin, -0.4); c.lineWidth = Math.max(1, r * 0.03); c.stroke();
    c.fillStyle = o.hair || '#5a3a22'; c.beginPath(); c.moveTo(-r * 0.9, -r * 0.35); c.quadraticCurveTo(-r * 0.4, -r * 0.62, 0, -r * 0.5); c.quadraticCurveTo(r * 0.5, -r * 0.7, r * 0.92, -r * 0.32); c.quadraticCurveTo(r * 0.8, -r * 1.05, 0, -r * 1.02); c.quadraticCurveTo(-r * 0.85, -r * 1.02, -r * 0.9, -r * 0.35); c.fill();
    const bl = (t % 3.6) < 0.14 && !o.noBlink;
    for (const sd of [-1, 1]) { const ex = sd * r * 0.36, ey = -r * 0.08;
      c.beginPath(); c.ellipse(ex, ey, r * 0.2, bl ? r * 0.02 : r * 0.16, 0, 0, TAU); c.fillStyle = sclera; c.fill(); c.strokeStyle = 'rgba(60,40,30,0.5)'; c.lineWidth = 1; c.stroke();
      if (!bl) { c.fillStyle = '#5a3a1a'; c.beginPath(); c.arc(ex + (o.look || 0) * r * 0.05, ey, r * 0.1, 0, TAU); c.fill(); c.fillStyle = '#120a06'; c.beginPath(); c.arc(ex + (o.look || 0) * r * 0.05, ey, r * 0.05, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - r * 0.03, ey - r * 0.04, r * 0.025, 0, TAU); c.fill(); }
      if (o.red) { c.strokeStyle = 'rgba(220,40,40,0.7)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(ex + sd * r * 0.18, ey + (i - 1.5) * r * 0.04); c.lineTo(ex + sd * r * 0.1, ey + (i - 1.5) * r * 0.03); c.stroke(); } }
      c.strokeStyle = S(o.hair || '#5a3a22', -0.1); c.lineWidth = Math.max(1, r * 0.05); c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - r * 0.16, ey - r * 0.26 + (o.sad ? sd * r * 0.05 : 0)); c.lineTo(ex + r * 0.16, ey - r * 0.26 - (o.sad ? sd * r * 0.05 : 0)); c.stroke(); }
    c.fillStyle = S(skin, -0.15); c.beginPath(); c.ellipse(0, r * 0.2, r * 0.09, r * 0.07, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(240,120,120,0.25)'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * r * 0.55, r * 0.3, r * 0.14, r * 0.08, 0, 0, TAU); c.fill(); }
    c.strokeStyle = '#8a3a30'; c.lineWidth = Math.max(1, r * 0.05); c.lineCap = 'round';
    if (mouth === 'open') { c.beginPath(); c.ellipse(0, r * 0.5, r * 0.15, r * 0.13, 0, 0, TAU); c.fillStyle = '#5a1a1a'; c.fill(); c.stroke(); }
    else if (mouth === 'sad') { c.beginPath(); c.arc(0, r * 0.62, r * 0.2, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
    else { c.beginPath(); c.arc(0, r * 0.36, r * 0.24, 0.18 * Math.PI, 0.82 * Math.PI); c.stroke(); }
    c.restore();
    return { mouth: [x, y + r * 0.5], nose: [x, y + r * 0.2], eyeL: [x - r * 0.36, y - r * 0.08], eyeR: [x + r * 0.36, y - r * 0.08] };
  }
  function bgRoom(c, W, Hh, gy, top, bot) { H.sky(c, W, Hh, top || '#f4e8d8', bot || '#e8d4bc'); c.fillStyle = 'rgba(160,120,80,0.08)'; for (let x = 0; x < W; x += 26) c.fillRect(x, 0, 13, gy); H.ground(c, W, Hh, gy, '#b88a5a', '#8a6440'); }
  function bgPark(c, W, Hh, k, t, gy) { H.sky(c, W, Hh, '#6ab0ea', '#dff0fb'); H.clouds(c, W, k, t, 3, 10 * k, gy - 80 * k, 4); H.hills(c, W, gy - 6 * k, 8 * k, '#9ac880', 2); H.ground(c, W, Hh, gy, '#86c060', '#5a9a40'); }
  const badge = (c, s, x, y, k, col) => Art.label(c, s, x, y, { size: Math.max(11, 7.2 * k), bg: col || 'rgba(10,15,35,0.85)', border: false });
  /* traseu (pentru drumul microbilor prin corp) */
  function along(P, u) { const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; } let s = u * tot; for (let i = 0; i < L.length; i++) { if (s <= L[i]) { const f = s / L[i]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; } s -= L[i]; } return P[P.length - 1]; }

  const items = [
    { tag: 'Peste tot', n: 'Microbii sunt peste tot', lab: 'Lumea nevăzută a microbilor',
      t: 'Microbii sunt niște ființe atât de mici, încât nu le vezi cu ochii: îți trebuie un microscop. Sunt peste tot: pe tobogan, în nisip, pe minge, pe clanța ușii, pe animale și pe mâinile noastre. Cei mai mulți sunt cuminți, ba unii chiar ne ajută. Dar unii sunt răi: bacterii, viruși și viermișori care ne pot îmbolnăvi dacă ajung în corpul nostru.',
      draw(c, W, Hh, k, t, gy, cx) {
        bgPark(c, W, Hh, k, t, gy);
        /* toboganul și nisipul */
        const sx = cx - 120 * k; c.strokeStyle = '#d04a3a'; c.lineWidth = 4 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx - 30 * k, gy + 10 * k); c.lineTo(sx - 30 * k, gy - 70 * k); c.moveTo(sx - 10 * k, gy + 10 * k); c.lineTo(sx - 10 * k, gy - 70 * k); c.stroke(); c.lineWidth = 1.6 * k; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(sx - 30 * k, gy - i * 13 * k); c.lineTo(sx - 10 * k, gy - i * 13 * k); } c.stroke();
        c.beginPath(); c.moveTo(sx - 12 * k, gy - 72 * k); c.quadraticCurveTo(sx + 30 * k, gy - 60 * k, sx + 50 * k, gy + 8 * k); c.lineTo(sx + 62 * k, gy + 8 * k); c.quadraticCurveTo(sx + 40 * k, gy - 68 * k, sx - 12 * k, gy - 82 * k); c.closePath(); H.fill(c, '#f2c23a', gy - 82 * k, gy, '#a07a10', 1.4);
        c.beginPath(); c.ellipse(cx + 40 * k, gy + 22 * k, 70 * k, 12 * k, 0, 0, TAU); H.fill(c, '#e8d098', gy + 10 * k, gy + 34 * k, '#b89a58', 1.2);
        c.beginPath(); c.arc(cx + 30 * k, gy + 12 * k, 10 * k, 0, TAU); H.fill(c, '#3a8ae0', gy, gy + 22 * k, '#1a4a8a', 1.2); c.strokeStyle = '#fff'; c.lineWidth = 2 * k; c.beginPath(); c.arc(cx + 30 * k, gy + 12 * k, 10 * k, 1, 2.6); c.stroke();
        H.person(c, cx - 40 * k, gy + 30 * k, 52 * k, t, { age: 'child', pose: 'wave', shirt: '#e05a5a', pants: '#3a5a9a', hairStyle: 'short', seed: 1 });
        /* microbii „nevăzuți”, ca niște umbre */
        for (let i = 0; i < 10; i++) germ(c, cx - 150 * k + ((i * 71) % 300) * k, gy - 30 * k + ((i * 37) % 60) * k + Math.sin(t + i) * 3 * k, 2.4 * k, t, i % 3 ? 'bact' : 'virus', i, { alpha: 0.35 });
        lens(c, cx + 125 * k, gy - 62 * k, 46 * k, k, (c) => { c.fillStyle = '#fbf2d0'; c.fillRect(cx + 70 * k, gy - 110 * k, 110 * k, 100 * k);
          germ(c, cx + 105 * k, gy - 82 * k, 8 * k, t, 'bact', 1); germ(c, cx + 145 * k, gy - 72 * k, 7 * k, t, 'virus', 2); germ(c, cx + 112 * k, gy - 44 * k, 7 * k, t, 'good', 3); germ(c, cx + 150 * k, gy - 38 * k, 5.4 * k, t, 'egg', 4); germ(c, cx + 130 * k, gy - 98 * k, 5 * k, t, 'bact', 5, { rot: 1 }); });
        badge(c, 'cu lupa: microbii!', cx + 125 * k, gy - 118 * k, k);
      } },
    { tag: 'Mâinile', n: 'Mâinile adună microbi', lab: 'Tot ce atingi lasă microbi pe mâini',
      t: 'Când te joci, mâinile ating o mulțime de lucruri: mingea, nisipul, câinele, clanța, banii, telefonul. La fiecare atingere, câțiva microbi sar pe degetele tale și se ascund chiar sub unghii. Nu se văd, nu se simt, dar sunt acolo, mii și mii!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#7ab8ea', '#e8f4fc'); H.ground(c, W, Hh, gy + 10 * k, '#86c060', '#5a9a40');
        const hx = cx, hy = gy - 30 * k; hand(c, hx, hy + 30 * k, 1.35 * k, 0, { dirty: true });
        /* obiectele de jur împrejur */
        const obj = [[cx - 140 * k, gy - 60 * k, 'ball'], [cx - 120 * k, gy + 10 * k, 'sand'], [cx + 130 * k, gy - 70 * k, 'door'], [cx + 135 * k, gy + 6 * k, 'dog']];
        for (const [ox, oy, kind] of obj) {
          if (kind === 'ball') { c.beginPath(); c.arc(ox, oy, 18 * k, 0, TAU); H.fill(c, '#3a8ae0', oy - 18 * k, oy + 18 * k, '#1a4a8a', 1.2); c.strokeStyle = '#fff'; c.lineWidth = 3 * k; c.beginPath(); c.arc(ox, oy, 18 * k, 1, 2.6); c.stroke(); }
          if (kind === 'sand') { c.beginPath(); c.ellipse(ox, oy, 34 * k, 12 * k, 0, 0, TAU); H.fill(c, '#e8d098', oy - 12 * k, oy + 12 * k, '#b89a58', 1); c.fillStyle = '#c03a3a'; c.fillRect(ox + 10 * k, oy - 22 * k, 3 * k, 18 * k); c.beginPath(); c.moveTo(ox + 4 * k, oy - 4 * k); c.lineTo(ox + 19 * k, oy - 4 * k); c.lineTo(ox + 15 * k, oy + 4 * k); c.lineTo(ox + 8 * k, oy + 4 * k); c.fill(); }
          if (kind === 'door') { c.fillStyle = '#9a6a3a'; c.fillRect(ox - 6 * k, oy - 40 * k, 40 * k, 90 * k); c.fillStyle = '#d8b040'; c.beginPath(); Art.roundRectPath(c, ox - 14 * k, oy - 4 * k, 22 * k, 6 * k, 3 * k); c.fill(); c.beginPath(); c.arc(ox + 4 * k, oy, 4 * k, 0, TAU); c.fill(); }
          if (kind === 'dog') { for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(ox - 4 * k + j * 3 * k, oy + 10 * k - j * 5 * k, 11 * k, 4 * k, 0, 0, TAU); H.fill(c, '#e0b84a', oy - 10 * k, oy + 14 * k, '#8a6a10', 1); } Art.text(c, 'bani', ox, oy + 26 * k, { size: Math.max(10, 6.5 * k), weight: 800 }); }
          /* microbi care sar din obiect pe mână */
          for (let j = 0; j < 3; j++) { const u = ((t * 0.35 + j / 3 + ox * 0.001) % 1), tx = hx + (j - 1) * 14 * k, ty = hy - 10 * k + j * 10 * k, px = ox + (tx - ox) * u, py = oy + (ty - oy) * u - Math.sin(u * Math.PI) * 40 * k; germ(c, px, py, 4 * k, t, (j + Math.round(ox)) % 3 ? 'bact' : 'virus', j + ox, { alpha: Math.min(1, u * 4) }); }
        }
        for (let i = 0; i < 9; i++) germ(c, hx - 26 * k + ((i * 23) % 52) * k, hy - 14 * k + ((i * 17) % 44) * k, 3.4 * k, t, i % 4 ? 'bact' : 'virus', i + 10);
        const n = 1000 + Math.floor(((t * 0.35) % 1) * 9) * 1000 + Math.floor(t * 0.35) * 9000;
        badge(c, 'microbi pe mână: ' + n.toLocaleString('ro-RO'), cx, gy - 112 * k, k, 'rgba(120,30,30,0.9)');
      } },
    { tag: 'Fața', n: 'Mâna la gură, la nas și la ochi', lab: 'Cele trei „uși” prin care intră microbii',
      t: 'Fără să ne dăm seama, ne atingem fața de zeci de ori pe oră: ne frecăm la ochi, ne scărpinăm la nas, ne băgăm degetele în gură sau ne roadem unghiile. Gura, nasul și ochii sunt ca niște uși deschise: microbii de pe mâini intră pe acolo direct în corp.',
      draw(c, W, Hh, k, t, gy, cx) {
        bgRoom(c, W, Hh, gy + 20 * k, '#e8f0f8', '#d8e4f0');
        const fr = 58 * k, fx = cx, fy = gy - 50 * k, cyc = (t * 0.25) % 1, door = Math.floor(t * 0.25) % 3;
        const F = face(c, fx, fy, fr, t, { mouth: door === 0 && cyc > 0.35 && cyc < 0.75 ? 'open' : 'smile', look: 0.3 });
        const tgt = door === 0 ? F.mouth : door === 1 ? F.nose : F.eyeR, reach = Math.sin(Math.min(1, cyc / 0.5) * Math.PI / 2) * (cyc < 0.8 ? 1 : (1 - cyc) / 0.2);
        const hx0 = cx + 150 * k, hy0 = gy + 60 * k, hx = hx0 + (tgt[0] + 30 * k - hx0) * reach, hy = hy0 + (tgt[1] + 34 * k - hy0) * reach;
        for (let i = 0; i < 6; i++) { const u = clamp01((cyc - 0.35 - i * 0.05) / 0.3); if (u <= 0 || u >= 1) continue; germ(c, hx - 24 * k + (tgt[0] - hx + 24 * k) * u, hy - 30 * k + (tgt[1] - hy + 30 * k) * u, 3.4 * k * (1 - u * 0.5), t, i % 2 ? 'virus' : 'bact', i, { alpha: 1 - u * 0.6 }); }
        hand(c, hx, hy, 0.95 * k, -0.6, { dirty: true, sleeve: '#3a7ad0' });
        const lbl = [['ochi', F.eyeL, 2, 0], ['nas', F.nose, 1, 1], ['gură', F.mouth, 0, 2]];
        for (const [s, p, i, row] of lbl) { const x = cx - 150 * k, y = gy - 96 * k + row * 42 * k; Art.label(c, s, x, y, { size: Math.max(12, 8 * k), tx: p[0] - 4 * k, ty: p[1], bg: i === door ? 'rgba(160,40,40,0.92)' : 'rgba(10,15,35,0.85)' }); }
      } },
    { tag: 'Obiecte', n: 'Lucrurile de pe jos, în gură', lab: 'Bețe, pietre, jucării murdare',
      t: 'Un băț, o pietricică, o jucărie căzută pe jos sau nisipul din parc par curate, dar pe ele stau microbi și ouă de viermișori, uneori lăsate de câini, pisici sau porumbei. Dacă bagi astfel de lucruri în gură, sau mănânci ceva care a căzut pe jos, îi ajuți pe microbi să intre în burtica ta.',
      draw(c, W, Hh, k, t, gy, cx) {
        bgPark(c, W, Hh, k, t, gy);
        /* pe jos: bețe, pietre, o jucărie, „urma” unui câine */
        c.strokeStyle = '#7a5030'; c.lineWidth = 3 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 170 * k, gy + 18 * k); c.lineTo(cx - 130 * k, gy + 12 * k); c.moveTo(cx - 146 * k, gy + 14 * k); c.lineTo(cx - 140 * k, gy + 6 * k); c.stroke();
        for (const [dx, dy, r] of [[-110, 24, 6], [-96, 20, 4], [150, 26, 7]]) { c.beginPath(); c.ellipse(cx + dx * k, gy + dy * k, r * k, r * 0.7 * k, 0, 0, TAU); H.fill(c, '#9a9a9a', gy + dy * k - r * k, gy + dy * k + r * k, '#5a5a5a', 1); }
        c.fillStyle = '#7a5a3a'; c.beginPath(); c.ellipse(cx + 120 * k, gy + 18 * k, 7 * k, 4 * k, 0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(cx + 128 * k, gy + 15 * k, 5 * k, 3 * k, 0.3, 0, TAU); c.fill();
        /* copilul ridică o jucărie de jos și o duce la gură */
        const cyc = (t * 0.22) % 1, up = Math.sin(Math.min(1, cyc / 0.6) * Math.PI / 2) * (cyc < 0.85 ? 1 : (1 - cyc) / 0.15);
        const P = H.person, px = cx - 20 * k, ph = 64 * k;
        const mouth = [px + 4 * k, gy + 30 * k - ph * 0.83], ground = [px + 34 * k, gy + 24 * k], hp = [ground[0] + (mouth[0] + 8 * k - ground[0]) * up, ground[1] + (mouth[1] + 4 * k - ground[1]) * up];
        P(c, px, gy + 30 * k, ph, t, { age: 'child', shirt: '#f2a23a', pants: '#3a5a9a', hairStyle: 'side', seed: 2, reachR: hp, lean: (1 - up) * 0.5, mouth: up > 0.8 ? 'open' : 'smile' });
        c.save(); c.translate(hp[0], hp[1]); c.rotate(-0.3); c.beginPath(); Art.roundRectPath(c, -6 * k, -5 * k, 16 * k, 8 * k, 3 * k); H.fill(c, '#3aa0d0', -5 * k, 3 * k, '#1a5a7a', 1); for (const dx of [-2, 7]) { c.fillStyle = '#2a2a2a'; c.beginPath(); c.arc(dx * k, 4 * k, 2.4 * k, 0, TAU); c.fill(); } c.restore();
        for (let i = 0; i < 4; i++) germ(c, hp[0] + Math.cos(t * 2 + i * 1.6) * 12 * k, hp[1] + Math.sin(t * 2 + i * 1.6) * 9 * k, 3 * k, t, i === 3 ? 'egg' : i % 2 ? 'virus' : 'bact', i);
        lens(c, cx + 120 * k, gy - 66 * k, 42 * k, k, (c) => { c.fillStyle = '#c8a878'; c.fillRect(cx + 70 * k, gy - 110 * k, 100 * k, 100 * k); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#b0905e' : '#d8b888'; c.beginPath(); c.arc(cx + 84 * k + (i * 37 % 76) * k, gy - 100 * k + (i * 23 % 76) * k, 5 * k, 0, TAU); c.fill(); }
          germ(c, cx + 104 * k, gy - 82 * k, 6.5 * k, t, 'egg', 1); germ(c, cx + 136 * k, gy - 74 * k, 6 * k, t, 'egg', 2); germ(c, cx + 118 * k, gy - 50 * k, 7 * k, t, 'bact', 3); germ(c, cx + 140 * k, gy - 46 * k, 6 * k, t, 'worm', 4); });
        badge(c, 'în pământ: ouă de viermi', cx + 120 * k, gy - 118 * k, k, 'rgba(120,30,30,0.9)');
      } },
    { tag: 'Drumul', n: 'Călătoria microbilor prin corp', lab: 'Gură → stomac → intestine',
      t: 'Microbii înghițiți coboară pe un tub, esofagul, până în stomac. În stomac e un suc foarte acru, acidul, care distruge mulți dintre ei, puf! Dar cei mai rezistenți trec mai departe, în intestine, unde se înmulțesc. Unii, ca virusul hepatitei, intră apoi în sânge și ajung la ficat.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#2a2440', '#3a2a4a');
        /* silueta corpului */
        const bx = cx - 20 * k, top = gy - 118 * k;
        c.beginPath(); c.ellipse(bx, top + 22 * k, 22 * k, 24 * k, 0, 0, TAU); c.fillStyle = '#f2c8a2'; c.fill();
        c.beginPath(); c.moveTo(bx - 10 * k, top + 42 * k); c.lineTo(bx - 50 * k, top + 60 * k); c.quadraticCurveTo(bx - 58 * k, top + 120 * k, bx - 46 * k, gy + 40 * k); c.lineTo(bx + 46 * k, gy + 40 * k); c.quadraticCurveTo(bx + 58 * k, top + 120 * k, bx + 50 * k, top + 60 * k); c.lineTo(bx + 10 * k, top + 42 * k); c.closePath(); c.fillStyle = 'rgba(242,200,162,0.35)'; c.fill(); c.strokeStyle = 'rgba(242,200,162,0.7)'; c.lineWidth = 1.5; c.stroke();
        /* ficatul, stomacul, intestinele */
        c.beginPath(); c.moveTo(bx - 40 * k, top + 70 * k); c.quadraticCurveTo(bx - 20 * k, top + 60 * k, bx + 6 * k, top + 66 * k); c.quadraticCurveTo(bx - 4 * k, top + 86 * k, bx - 36 * k, top + 90 * k); c.closePath(); H.fill(c, '#a8443a', top + 60 * k, top + 90 * k, '#6a2018', 1);
        c.beginPath(); c.moveTo(bx + 4 * k, top + 66 * k); c.quadraticCurveTo(bx + 40 * k, top + 62 * k, bx + 36 * k, top + 86 * k); c.quadraticCurveTo(bx + 24 * k, top + 100 * k, bx + 6 * k, top + 90 * k); c.closePath(); H.fill(c, '#e88a8a', top + 62 * k, top + 100 * k, '#a04a4a', 1);
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(180,240,80,0.25)'; c.beginPath(); c.ellipse(bx + 22 * k, top + 84 * k, 12 * k, 6 * k, 0, 0, TAU); c.fill(); c.restore();
        c.strokeStyle = '#e8a88a'; c.lineWidth = 7 * k; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx + 10 * k, top + 98 * k); for (let i = 0; i < 4; i++) { const y = top + 104 * k + i * 9 * k; c.lineTo(bx + 30 * k * (i % 2 ? -1 : 1), y); } c.lineTo(bx - 4 * k, gy + 30 * k); c.stroke(); c.strokeStyle = 'rgba(160,90,70,0.5)'; c.lineWidth = 1.2; c.stroke();
        c.strokeStyle = '#d89a8a'; c.lineWidth = 3.4 * k; c.beginPath(); c.moveTo(bx, top + 40 * k); c.lineTo(bx + 4 * k, top + 68 * k); c.stroke();
        c.fillStyle = '#8a3a30'; c.beginPath(); c.ellipse(bx + 2 * k, top + 34 * k, 6 * k, 3 * k, 0, 0, TAU); c.fill();
        /* drumul microbilor */
        const P = [[bx + 2 * k, top + 34 * k], [bx + 3 * k, top + 52 * k], [bx + 4 * k, top + 68 * k], [bx + 20 * k, top + 80 * k], [bx + 12 * k, top + 98 * k], [bx + 30 * k, top + 104 * k], [bx - 30 * k, top + 113 * k], [bx + 30 * k, top + 122 * k], [bx - 30 * k, top + 131 * k]];
        for (let i = 0; i < 8; i++) { const u = ((t * 0.09 + i / 8) % 1), kill = i % 3 !== 0; if (kill && u > 0.42) { if (u < 0.5) pop(c, P[3][0], P[3][1], 5 * k, (u - 0.42) / 0.08); continue; } const p = along(P, u); germ(c, p[0], p[1], 3.4 * k, t, i % 2 ? 'bact' : 'virus', i); }
        for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.3; c.fillStyle = 'rgba(190,240,90,0.75)'; c.beginPath(); c.arc(bx + 20 * k + Math.cos(a) * 8 * k, top + 84 * k + Math.sin(a) * 4 * k - ((t * 8 + i * 3) % 6) * k, 1.4 * k, 0, TAU); c.fill(); }
        const L = (s, x, y, tx, ty) => Art.label(c, s, x, y, { size: Math.max(11, 6.8 * k), tx, ty });
        L('gura', cx + 90 * k, top + 28 * k, bx + 8 * k, top + 34 * k); L('esofagul', cx + 100 * k, top + 52 * k, bx + 6 * k, top + 54 * k); L('stomacul: acidul îi distruge', cx + 128 * k, top + 80 * k, bx + 34 * k, top + 82 * k); L('intestinele', cx + 100 * k, top + 116 * k, bx + 32 * k, top + 116 * k); L('ficatul', cx - 140 * k, top + 70 * k, bx - 36 * k, top + 78 * k);
      } },
    { tag: 'Burta', n: 'Boala de burtă (enterocolita)', lab: 'Diaree, vomă și febră',
      t: 'Când microbii răi se înmulțesc în intestine, ne doare burta, vomităm, avem diaree și uneori febră. Corpul încearcă așa să-i dea afară, dar pierde multă apă. De aceea un copil bolnav trebuie să bea des, câte puțin, apă sau o soluție de la farmacie, și să-l vadă doctorul. Așa se transmit microbi ca rotavirusul, norovirusul sau salmonela.',
      draw(c, W, Hh, k, t, gy, cx) {
        bgRoom(c, W, Hh, gy + 6 * k, '#dfe8f4', '#cfdcea');
        c.fillStyle = '#1a2a4a'; c.fillRect(cx + 110 * k, gy - 110 * k, 56 * k, 50 * k); c.fillStyle = '#f4f0d0'; c.beginPath(); c.arc(cx + 145 * k, gy - 96 * k, 8 * k, 0, TAU); c.fill(); c.strokeStyle = '#e8e0d0'; c.lineWidth = 3 * k; c.strokeRect(cx + 110 * k, gy - 110 * k, 56 * k, 50 * k);
        /* patul */
        c.beginPath(); Art.roundRectPath(c, cx - 150 * k, gy - 30 * k, 220 * k, 40 * k, 8 * k); H.fill(c, '#8a5a3a', gy - 30 * k, gy + 10 * k, '#5a3a20', 1); c.fillStyle = '#5a3a20'; c.fillRect(cx - 156 * k, gy - 70 * k, 10 * k, 90 * k);
        c.beginPath(); Art.roundRectPath(c, cx - 144 * k, gy - 50 * k, 42 * k, 22 * k, 10 * k); H.fill(c, '#f4f4f8', gy - 50 * k, gy - 28 * k, '#a0a0b0', 1);
        const sad = face(c, cx - 112 * k, gy - 62 * k, 24 * k, t, { mouth: 'sad', sad: true, skin: '#eec0a0' });
        c.beginPath(); c.moveTo(cx - 96 * k, gy - 44 * k); c.quadraticCurveTo(cx - 20 * k, gy - 66 * k, cx + 66 * k, gy - 40 * k); c.lineTo(cx + 66 * k, gy - 22 * k); c.lineTo(cx - 96 * k, gy - 22 * k); c.closePath(); H.fill(c, '#6aa0d8', gy - 66 * k, gy - 22 * k, '#3a6a9a', 1);
        c.strokeStyle = '#e0e0e8'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(cx - 132 * k, gy - 64 * k); c.lineTo(cx - 140 * k, gy - 80 * k); c.stroke(); c.fillStyle = '#e04a4a'; c.beginPath(); c.arc(cx - 132 * k, gy - 64 * k, 2 * k, 0, TAU); c.fill();
        for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; c.strokeStyle = 'rgba(220,60,60,' + (1 - u) + ')'; c.lineWidth = 1.6 * k; c.beginPath(); c.arc(cx - 30 * k, gy - 52 * k, (8 + u * 16) * k, -2.4, -0.7); c.stroke(); }
        /* paharul cu apă */
        c.fillStyle = '#9a6a3a'; c.fillRect(cx + 90 * k, gy - 20 * k, 40 * k, 30 * k); c.beginPath(); c.moveTo(cx + 100 * k, gy - 44 * k); c.lineTo(cx + 120 * k, gy - 44 * k); c.lineTo(cx + 117 * k, gy - 20 * k); c.lineTo(cx + 103 * k, gy - 20 * k); c.closePath(); c.fillStyle = 'rgba(200,230,255,0.6)'; c.fill(); c.strokeStyle = '#8ab0d0'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(90,170,240,0.7)'; c.fillRect(cx + 103.5 * k, gy - 34 * k, 13 * k, 13 * k);
        badge(c, 'bea apă des, câte puțin', cx + 110 * k, gy - 54 * k, k, 'rgba(20,80,140,0.92)');
        /* în burtă: microbii se înmulțesc */
        lens(c, cx - 30 * k, gy - 100 * k, 32 * k, k, (c) => { c.fillStyle = '#f2b0a8'; c.fillRect(cx - 70 * k, gy - 140 * k, 80 * k, 80 * k); c.strokeStyle = '#d88a80'; c.lineWidth = 6 * k; c.beginPath(); c.arc(cx - 30 * k, gy - 100 * k, 22 * k, 0, TAU); c.stroke(); const n = 3 + Math.floor((t * 0.5) % 6); for (let i = 0; i < n; i++) germ(c, cx - 50 * k + (i * 17 % 40) * k, gy - 116 * k + (i * 11 % 32) * k, 4.6 * k, t, i % 3 ? 'bact' : 'virus', i); });
      } },
    { tag: 'Viermi', n: 'Viermișorii din burtă', lab: 'Oxiuri și limbrici',
      t: 'Unii microbi sunt de fapt viermișori: oxiurii, mici și albi ca niște ațe, și limbricii, mai mari, care vin din pământ. Ouăle lor sunt atât de mici, încât stau ascunse sub unghii. Oxiurii te mănâncă la fund noaptea; dacă te scarpini, ouăle ajung pe degete și apoi iar în gură. Doctorul dă un medicament pentru toată familia, iar unghiile scurte și spălatul pe mâini opresc viermișorii.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#3a1a2a', '#5a2a3a');
        /* un tub de intestin, deschis ca să vedem înăuntru */
        c.beginPath(); c.moveTo(0, gy - 70 * k); c.bezierCurveTo(W * 0.3, gy - 110 * k, W * 0.7, gy - 30 * k, W, gy - 70 * k); c.lineTo(W, gy + 30 * k); c.bezierCurveTo(W * 0.7, gy + 70 * k, W * 0.3, gy - 10 * k, 0, gy + 30 * k); c.closePath(); const g = c.createLinearGradient(0, gy - 100 * k, 0, gy + 60 * k); g.addColorStop(0, '#e8a0a0'); g.addColorStop(0.5, '#f4c0b8'); g.addColorStop(1, '#c87a7a'); c.fillStyle = g; c.fill(); c.strokeStyle = '#a05050'; c.lineWidth = 2; c.stroke();
        c.strokeStyle = 'rgba(160,80,80,0.35)'; c.lineWidth = 1.4; for (let i = 0; i < 18; i++) { const x = i / 17 * W; c.beginPath(); c.moveTo(x, gy - 60 * k + Math.sin(i) * 20 * k); c.quadraticCurveTo(x + 8 * k, gy - 20 * k, x, gy + 20 * k + Math.sin(i * 2) * 10 * k); c.stroke(); }
        for (let i = 0; i < 7; i++) { const x = cx - 160 * k + i * 52 * k + Math.sin(t * 0.4 + i) * 10 * k, y = gy - 36 * k + Math.sin(i * 1.7) * 26 * k; germ(c, x, y, (i === 3 ? 7.5 : 4.4) * k, t, 'worm', i); }
        for (let i = 0; i < 10; i++) germ(c, cx - 170 * k + (i * 37) % 340 * k, gy - 6 * k + ((i * 19) % 30) * k, 2.4 * k, t, 'egg', i * 0.7);
        /* lupa pe vârful unui deget: ouă sub unghie */
        lens(c, cx + 128 * k, gy - 88 * k, 34 * k, k, (c) => { c.fillStyle = '#f0c09a'; c.fillRect(cx + 90 * k, gy - 130 * k, 80 * k, 80 * k); c.fillStyle = '#f8dccc'; c.beginPath(); Art.roundRectPath(c, cx + 104 * k, gy - 118 * k, 46 * k, 30 * k, 12 * k); c.fill(); c.fillStyle = '#7a6040'; c.fillRect(cx + 104 * k, gy - 92 * k, 46 * k, 6 * k); germ(c, cx + 116 * k, gy - 82 * k, 4 * k, t, 'egg', 1); germ(c, cx + 134 * k, gy - 80 * k, 4 * k, t, 'egg', 2.2); germ(c, cx + 126 * k, gy - 70 * k, 4 * k, t, 'egg', 3.1); });
        badge(c, 'ouă sub unghie', cx + 128 * k, gy - 132 * k, k, 'rgba(120,30,30,0.9)');
      } },
    { tag: 'Ficatul', n: 'Hepatita A: ficatul se îmbolnăvește', lab: 'Hepatita A, „boala mâinilor murdare”',
      t: 'Hepatita A e un virus care se ia de pe mâini murdare, din mâncare nespălată sau din apă murdară. De aceea i se spune „boala mâinilor murdare”. Virusul ajunge la ficat și îl umflă. Ficatul e un organ mare din dreapta burții: curăță sângele ca un filtru, face bila care ne ajută să digerăm și păstrează energie. Bolnavul e foarte obosit, nu are poftă de mâncare și îi e greață.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#2a1e30', '#3a2a40');
        const sick = 0.5 + 0.5 * Math.sin(t * 0.35 - 1.6), lx = cx - 10 * k, ly = gy - 50 * k, sw = 1 + sick * 0.08;
        /* vasul de sânge prin care vin virușii */
        c.strokeStyle = '#a02a2a'; c.lineWidth = 12 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 200 * k, gy + 30 * k); c.quadraticCurveTo(cx - 120 * k, gy + 20 * k, lx - 40 * k, ly + 30 * k); c.stroke(); c.strokeStyle = '#d04a4a'; c.lineWidth = 7 * k; c.stroke();
        for (let i = 0; i < 4; i++) { const u = (t * 0.2 + i / 4) % 1; const p = along([[cx - 200 * k, gy + 30 * k], [cx - 130 * k, gy + 22 * k], [lx - 40 * k, ly + 30 * k], [lx - 10 * k + i * 12 * k, ly + i * 4 * k]], u); germ(c, p[0], p[1], 4 * k, t, 'virus', i); }
        /* ficatul (mare, maro-roșcat); când e bolnav se umflă și se pătează */
        c.save(); c.translate(lx, ly); c.scale(sw, sw);
        c.beginPath(); c.moveTo(-90 * k, -10 * k); c.bezierCurveTo(-80 * k, -50 * k, 20 * k, -56 * k, 80 * k, -36 * k); c.bezierCurveTo(100 * k, -28 * k, 96 * k, -10 * k, 70 * k, 0); c.bezierCurveTo(30 * k, 20 * k, -10 * k, 42 * k, -50 * k, 40 * k); c.bezierCurveTo(-80 * k, 38 * k, -96 * k, 14 * k, -90 * k, -10 * k); c.closePath();
        const col = Art.mix ? Art.mix('#9a3a2e', '#c8783a', sick) : '#9a3a2e'; H.fill(c, col, -56 * k, 42 * k, '#4a1810', 1.6);
        c.strokeStyle = 'rgba(70,20,10,0.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10 * k, -48 * k); c.quadraticCurveTo(-4 * k, -10 * k, -20 * k, 36 * k); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.ellipse(-30 * k, -26 * k, 30 * k, 8 * k, -0.2, 0, TAU); c.fill();
        c.fillStyle = '#5a9a3a'; c.beginPath(); c.ellipse(20 * k, 22 * k, 10 * k, 14 * k, 0.4, 0, TAU); c.fill(); c.strokeStyle = '#2a5a1a'; c.lineWidth = 1; c.stroke();
        if (sick > 0.1) { c.fillStyle = 'rgba(240,200,80,' + sick * 0.55 + ')'; for (const [x, y, r] of [[-50, -10, 10], [10, -30, 12], [40, -14, 8], [-20, 18, 9]]) { c.beginPath(); c.arc(x * k, y * k, r * k, 0, TAU); c.fill(); } for (let i = 0; i < 6; i++) germ(c, (-60 + i * 24) * k, (-20 + (i % 2) * 24) * k, 4.4 * k, t, 'virus', i + 5, { alpha: sick }); }
        /* fața ficatului: veselă când e sănătos, tristă când e bolnav */
        c.restore();
        const ex = lx + 30 * k, ey = ly - 22 * k; for (const sd of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + sd * 10 * k, ey, 5 * k, 0, TAU); c.fill(); c.fillStyle = '#1a1010'; c.beginPath(); c.arc(ex + sd * 10 * k, ey + 1 * k, 2.4 * k, 0, TAU); c.fill(); }
        c.strokeStyle = '#2a1010'; c.lineWidth = 1.8 * k; c.lineCap = 'round'; c.beginPath(); if (sick > 0.5) c.arc(ex, ey + 18 * k, 7 * k, 1.15 * Math.PI, 1.85 * Math.PI); else c.arc(ex, ey + 6 * k, 7 * k, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
        const jobs = ['curăță sângele', 'face bila', 'păstrează energie']; jobs.forEach((s, i) => badge(c, (sick > 0.5 ? '✗ ' : '✓ ') + s, cx + 150 * k, gy - 100 * k + i * 26 * k, k, sick > 0.5 ? 'rgba(130,40,30,0.9)' : 'rgba(30,110,60,0.9)'));
        badge(c, sick > 0.5 ? 'ficat bolnav (umflat)' : 'ficat sănătos', lx, gy + 22 * k, k);
      } },
    { tag: 'Icterul', n: 'Îngălbeneala (icterul)', lab: 'Pielea și ochii se fac galbeni',
      t: 'În sânge se formează mereu o substanță galbenă, bilirubina, din globulele roșii bătrâne. Ficatul sănătos o scoate din corp. Când ficatul e bolnav, bilirubina rămâne în sânge și pielea și albul ochilor se fac galbene: asta e îngălbeneala, sau icterul. Pipiul se face închis la culoare. Copilul are nevoie de doctor, de odihnă și de răbdare: de obicei se vindecă în câteva săptămâni. Există și un vaccin care ne apără de hepatita A.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#eef2f6', '#dde4ec');
        const y = gy - 40 * k, r = 50 * k, yel = 0.5 + 0.5 * Math.sin(t * 0.5 - 1.6);
        face(c, cx - 95 * k, y, r, t, { mouth: 'smile' });
        const skin = Art.mix ? Art.mix('#f2c8a2', '#e6cf5a', 0.4 + yel * 0.6) : '#e6cf5a', scl = Art.mix ? Art.mix('#ffffff', '#f2dc4a', 0.4 + yel * 0.6) : '#f2dc4a';
        face(c, cx + 95 * k, y, r, t + 1.3, { mouth: 'sad', sad: true, skin, sclera: scl, hair: '#3a2a1a' });
        badge(c, 'sănătos', cx - 95 * k, gy + 30 * k, k, 'rgba(30,110,60,0.92)'); badge(c, 'cu îngălbeneală', cx + 95 * k, gy + 30 * k, k, 'rgba(160,120,10,0.95)');
        Art.label(c, 'albul ochilor: galben', cx + 30 * k, y - 76 * k, { size: Math.max(11, 6.8 * k), tx: cx + 95 * k - r * 0.36, ty: y - r * 0.08 });
        /* bilirubina: picăturile galbene care rămân în sânge */
        for (let i = 0; i < 8; i++) { const a = t * 0.6 + i * 0.8, rr = 64 * k + Math.sin(i * 2) * 6 * k; c.fillStyle = 'rgba(240,200,40,' + (0.3 + yel * 0.5) + ')'; c.beginPath(); c.arc(cx + 95 * k + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.9, 3.4 * k, 0, TAU); c.fill(); }
      } },
    { tag: 'Alte boli', n: 'Și alte boli vin de pe mâini', lab: 'Răceala, gripa, conjunctivita, paraziții din nisip',
      t: 'Tot de pe mâini murdare ne putem lua: răceala și gripa (când ducem mâna la nas sau la ochi după ce am atins ceva atins de un om bolnav), conjunctivita (ochii roșii care ustură și lăcrimează) și paraziți de la câini și pisici, din nisipul în care și-au făcut nevoile. Vestea bună: dacă ne spălăm pe mâini, ne ferim de cele mai multe dintre ele.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#2a3450', '#3a4668');
        const pw = 80 * k, ph = 112 * k, x0 = cx - 175 * k, y0 = gy - 112 * k;
        const P = [['Răceala și gripa', '#4a7ac0'], ['Conjunctivita', '#c04a6a'], ['Burta', '#4aa070'], ['Paraziți din nisip', '#c08a3a']];
        P.forEach(([s, col], i) => { const x = x0 + i * (pw + 10 * k), y = y0;
          c.beginPath(); Art.roundRectPath(c, x, y, pw, ph, 10 * k); c.fillStyle = Art.rgba(col, 0.25); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke();
          const fx = x + pw / 2, fy = y + 46 * k;
          if (i === 0) { face(c, fx, fy, 28 * k, t, { mouth: 'sad', sad: true }); c.fillStyle = 'rgba(160,220,120,0.8)'; const d = (t * 0.8) % 1; c.beginPath(); c.ellipse(fx + 1 * k, fy + 10 * k + d * 8 * k, 2.2 * k, 3 * k * (0.6 + d), 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); Art.roundRectPath(c, fx + 14 * k, fy + 2 * k, 16 * k, 14 * k, 3 * k); c.fill(); germ(c, fx - 20 * k, fy - 24 * k, 4 * k, t, 'virus', i); }
          if (i === 1) { face(c, fx, fy, 28 * k, t, { mouth: 'sad', red: true, sclera: '#f6b0b0' }); c.fillStyle = 'rgba(120,190,255,0.8)'; const d = (t * 0.6) % 1; c.beginPath(); c.arc(fx + 12 * k, fy + d * 18 * k, 1.8 * k, 0, TAU); c.fill(); germ(c, fx + 22 * k, fy - 24 * k, 4 * k, t, 'bact', i); }
          if (i === 2) { c.beginPath(); c.ellipse(fx, fy, 26 * k, 22 * k, 0, 0, TAU); H.fill(c, '#e88a8a', fy - 22 * k, fy + 22 * k, '#a04a4a', 1.4); for (let j = 0; j < 4; j++) germ(c, fx - 14 * k + j * 9 * k, fy + Math.sin(t + j) * 6 * k, 3.4 * k, t, j % 2 ? 'virus' : 'bact', j); }
          if (i === 3) { c.beginPath(); c.ellipse(fx, fy + 12 * k, 32 * k, 12 * k, 0, 0, TAU); H.fill(c, '#e8d098', fy, fy + 24 * k, '#b89a58', 1); for (const [px, py] of [[-18, 8], [-4, 16], [8, 6]]) { c.fillStyle = 'rgba(110,80,40,0.55)'; c.beginPath(); c.ellipse(fx + px * k, fy + py * k, 3.4 * k, 2.6 * k, 0, 0, TAU); c.fill(); for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(fx + px * k + (q - 1.5) * 2.4 * k, fy + py * k - 3.6 * k - Math.abs(q - 1.5) * -0.6 * k, 1.1 * k, 0, TAU); c.fill(); } } germ(c, fx + 18 * k, fy + 12 * k, 3 * k, t, 'egg', 1); germ(c, fx + 24 * k, fy + 16 * k, 3 * k, t, 'egg', 2); }
          Art.text(c, s, fx, y + ph - 18 * k, { size: Math.max(10, 6.6 * k), weight: 800 }); });
      } },
    { tag: 'Apărarea', n: 'Cum se apără corpul', lab: 'Saliva, acidul, globulele albe și vaccinurile',
      t: 'Corpul nostru are o armată care luptă cu microbii: saliva și acidul din stomac distrug mulți dintre ei, iar globulele albe din sânge îi vânează pe cei care trec (vezi modulul „Bătălia din corp”). Vaccinurile, de exemplu cel pentru hepatita A, ne învață corpul dinainte cum să-i învingă. Dar cel mai bine e să nu-i lăsăm deloc să intre!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#3a1a2a', '#6a2a3a');
        for (let i = 0; i < 26; i++) { const x = ((i * 53 + t * 20) % (W + 40)) - 20, y = ((i * 37) % 100) / 100 * Hh; c.fillStyle = 'rgba(200,40,50,0.55)'; c.beginPath(); c.ellipse(x, y, 9 * k, 6 * k, i, 0, TAU); c.fill(); c.fillStyle = 'rgba(150,20,30,0.5)'; c.beginPath(); c.ellipse(x, y, 4 * k, 2.4 * k, i, 0, TAU); c.fill(); }
        /* globula albă care „înghite” microbii */
        const wx = cx - 20 * k + Math.sin(t * 0.5) * 30 * k, wy = gy - 50 * k, R = 34 * k;
        c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, rr = R * (1 + 0.08 * Math.sin(a * 5 + t * 2)); i ? c.lineTo(wx + Math.cos(a) * rr, wy + Math.sin(a) * rr) : c.moveTo(wx + Math.cos(a) * rr, wy + Math.sin(a) * rr); } c.closePath(); const g = c.createRadialGradient(wx - R * 0.3, wy - R * 0.3, 0, wx, wy, R); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c8d4e8'); c.fillStyle = g; c.fill(); c.strokeStyle = '#8a9ab8'; c.lineWidth = 2; c.stroke();
        c.fillStyle = 'rgba(150,120,200,0.55)'; c.beginPath(); c.ellipse(wx - 6 * k, wy + 4 * k, 12 * k, 9 * k, 0.4, 0, TAU); c.fill();
        eyes(c, wx + 6 * k, wy - 12 * k, 14 * k, t, 1, false);
        for (let i = 0; i < 5; i++) { const u = (t * 0.25 + i / 5) % 1, a = i * 1.26, d = (1 - u) * 110 * k + R * 0.6; const gx = wx + Math.cos(a) * d, gy2 = wy + Math.sin(a) * d * 0.6; if (u > 0.85) { pop(c, wx + Math.cos(a) * R * 0.6, wy + Math.sin(a) * R * 0.36, 5 * k, (u - 0.85) / 0.15); continue; } germ(c, gx, gy2, 5 * k, t, i % 2 ? 'virus' : 'bact', i); }
        /* scutul vaccinului */
        const sx = cx + 140 * k, sy = gy - 60 * k; c.beginPath(); c.moveTo(sx, sy - 34 * k); c.quadraticCurveTo(sx + 30 * k, sy - 30 * k, sx + 30 * k, sy - 20 * k); c.quadraticCurveTo(sx + 30 * k, sy + 16 * k, sx, sy + 34 * k); c.quadraticCurveTo(sx - 30 * k, sy + 16 * k, sx - 30 * k, sy - 20 * k); c.quadraticCurveTo(sx - 30 * k, sy - 30 * k, sx, sy - 34 * k); c.closePath(); H.fill(c, '#4a9ae0', sy - 34 * k, sy + 34 * k, '#1a4a8a', 2);
        c.strokeStyle = '#fff'; c.lineWidth = 4 * k; c.beginPath(); c.moveTo(sx - 12 * k, sy); c.lineTo(sx - 2 * k, sy + 10 * k); c.lineTo(sx + 14 * k, sy - 10 * k); c.stroke();
        badge(c, 'vaccinul', sx, sy + 48 * k, k, 'rgba(20,70,140,0.92)'); badge(c, 'globula albă', wx, wy + R + 16 * k, k);
      } },
    { tag: 'Spălatul', n: 'Spălatul pe mâini, ca un erou', lab: '20 de secunde cu apă și săpun',
      t: 'Săpunul e un super-erou: lipește microbii de spumă, iar apa îi duce pe scurgere. Spală-te 20 de secunde, cât să cânți de două ori „La mulți ani”: palmă pe palmă, pe dos, între degete, degetele mari și unghiile. Spală-te mereu înainte de masă, după toaletă, după joaca afară, după ce mângâi un animal și după ce îți sufli nasul.',
      draw(c, W, Hh, k, t, gy, cx) {
        bgRoom(c, W, Hh, gy + 24 * k, '#e4f0f6', '#d4e6ee');
        c.fillStyle = '#e8f2f6'; for (let x = 0; x < W; x += 20 * k) for (let y = 0; y < gy; y += 20 * k) { c.strokeStyle = 'rgba(150,180,200,0.4)'; c.strokeRect(x, y, 20 * k, 20 * k); }
        /* chiuveta și robinetul */
        c.beginPath(); c.ellipse(cx - 20 * k, gy + 16 * k, 110 * k, 18 * k, 0, 0, TAU); H.fill(c, '#f4f8fa', gy, gy + 34 * k, '#8aa0b0', 1.5); c.beginPath(); c.ellipse(cx - 20 * k, gy + 14 * k, 92 * k, 12 * k, 0, 0, TAU); c.fillStyle = '#c8d8e0'; c.fill();
        c.strokeStyle = '#a8b4bc'; c.lineWidth = 8 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 20 * k, gy - 2 * k); c.lineTo(cx - 20 * k, gy - 110 * k); c.quadraticCurveTo(cx - 20 * k, gy - 124 * k, cx + 8 * k, gy - 122 * k); c.stroke();
        const cycle = 24, tt = t % cycle, sec = Math.min(20, Math.floor(tt)), steps = ['udă mâinile', 'pune săpun', 'palmă pe palmă', 'pe dosul palmei', 'între degete', 'degetul mare', 'unghiile', 'clătește', 'șterge cu prosopul'];
        const si = Math.min(steps.length - 1, Math.floor(tt / (cycle / steps.length)));
        c.fillStyle = 'rgba(140,200,255,0.6)'; c.fillRect(cx + 4 * k, gy - 118 * k, 6 * k, 90 * k);
        /* mâinile care se freacă */
        const rub = Math.sin(t * 6) * 10 * k; hand(c, cx - 18 * k + rub, gy - 30 * k, 0.85 * k, -0.25, { sleeve: '#e05a5a' }); hand(c, cx + 22 * k - rub, gy - 32 * k, 0.85 * k, 0.25, { sleeve: '#e05a5a' });
        /* spuma și bulele, microbii care dispar */
        const foam = si >= 1 && si <= 6;
        if (foam) for (let i = 0; i < 26; i++) { const a = i * 2.4, rr = (10 + (i * 7) % 36) * k, bx = cx + Math.cos(a) * rr, by = gy - 30 * k + Math.sin(a) * rr * 0.7 - ((t * 10 + i * 5) % 20) * k * 0.4; c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(bx, by, (3 + i % 4) * k, 0, TAU); c.fill(); c.strokeStyle = 'rgba(160,200,230,0.8)'; c.lineWidth = 1; c.stroke(); }
        const left = Math.max(0, 8 - Math.floor(tt / 2.5));
        for (let i = 0; i < 8; i++) { const gx = cx - 40 * k + (i * 23 % 80) * k, gyy = gy - 60 * k + (i * 17 % 50) * k; if (i < left) germ(c, gx, gyy, 4 * k, t, i % 3 ? 'bact' : 'virus', i, { alpha: foam ? 0.8 : 1 }); else { const u = ((tt - (8 - i) * 2.5) % 2.5) / 2.5; if (u < 1 && tt < 21) pop(c, gx, gyy, 4 * k, u); } }
        /* cronometrul de 20 de secunde */
        const tx = cx + 140 * k, ty = gy - 70 * k, tr = 34 * k; c.beginPath(); c.arc(tx, ty, tr, 0, TAU); c.fillStyle = 'rgba(10,15,35,0.85)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 6 * k; c.stroke();
        c.strokeStyle = sec >= 20 ? '#5ee7a0' : '#ffd166'; c.beginPath(); c.arc(tx, ty, tr, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, tt / 20)); c.stroke();
        Art.text(c, sec >= 20 ? '✓' : String(sec), tx, ty - 2 * k, { size: 22 * k, weight: 800, color: sec >= 20 ? '#5ee7a0' : '#fff' }); Art.text(c, 'secunde', tx, ty + 16 * k, { size: Math.max(9, 6 * k), weight: 700, color: 'rgba(255,255,255,0.75)' });
        badge(c, (si + 1) + '. ' + steps[si], cx - 20 * k, gy - 140 * k + 14 * k, k, 'rgba(20,90,150,0.92)');
      } },
    { tag: 'Reguli', n: 'Regulile eroului cu mâini curate', lab: 'Ce să ții minte',
      t: 'Nu băga mâinile în gură și nu roade unghiile. Nu pune în gură bețe, pietre, nisip sau jucării de pe jos. Nu mânca ce a căzut pe jos. Spală-te pe mâini înainte de masă și după toaletă sau joacă. Spală fructele înainte să le mănânci. Bea apă doar de la robinet sau din sticlă, nu din bălți ori fântâni. Strănută în cot, nu în palmă. Așa ești un erou care se apără singur de microbi!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#4a3a8a', '#8a6ac8');
        for (let i = 0; i < 14; i++) { const a = t * 0.2 + i / 14 * TAU; c.fillStyle = 'rgba(255,255,255,0.06)'; c.beginPath(); c.moveTo(cx - 110 * k, gy - 40 * k); c.lineTo(cx - 110 * k + Math.cos(a) * 400 * k, gy - 40 * k + Math.sin(a) * 400 * k); c.lineTo(cx - 110 * k + Math.cos(a + 0.2) * 400 * k, gy - 40 * k + Math.sin(a + 0.2) * 400 * k); c.fill(); }
        /* eroul, cu pelerină și insignă */
        const hx = cx - 110 * k, hy = gy + 30 * k, sway = Math.sin(t * 1.5) * 6 * k;
        c.beginPath(); c.moveTo(hx - 12 * k, hy - 52 * k); c.quadraticCurveTo(hx - 40 * k - sway, hy - 20 * k, hx - 36 * k - sway, hy - 2 * k); c.lineTo(hx + 10 * k, hy - 6 * k); c.lineTo(hx + 10 * k, hy - 50 * k); c.closePath(); H.fill(c, '#e04a4a', hy - 52 * k, hy, '#8a1a1a', 1.4);
        H.person(c, hx, hy, 70 * k, t, { age: 'child', pose: 'wave', shirt: '#3a7ad0', pants: '#2a3a6a', hairStyle: 'short', seed: 4, mouth: 'smile' });
        c.beginPath(); c.arc(hx + 2 * k, hy - 46 * k, 7 * k, 0, TAU); H.fill(c, '#f2c23a', hy - 53 * k, hy - 39 * k, '#a07a10', 1); c.strokeStyle = '#fff'; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(hx - 2 * k, hy - 46 * k); c.lineTo(hx + 1 * k, hy - 43 * k); c.lineTo(hx + 6 * k, hy - 49 * k); c.stroke();
        const R = [[true, 'mâini spălate înainte de masă'], [false, 'mâinile sau unghiile în gură'], [false, 'bețe, nisip, jucării de pe jos'], [false, 'mâncare căzută pe jos'], [true, 'fructe spălate'], [true, 'strănut în cot']];
        const x0 = cx - 40 * k, y0 = gy - 118 * k, lh = 24 * k, fz = Math.max(11, 8 * k);
        R.forEach(([ok, s], i) => { const y = y0 + i * lh, on = Math.floor(t * 0.7) % R.length === i; c.beginPath(); Art.roundRectPath(c, x0, y, 200 * k, lh - 5 * k, 8 * k); c.fillStyle = on ? 'rgba(255,255,255,0.22)' : 'rgba(10,15,35,0.55)'; c.fill();
          const ix = x0 + 12 * k, iy = y + (lh - 5 * k) / 2; c.beginPath(); c.arc(ix, iy, 7 * k, 0, TAU); c.fillStyle = ok ? '#2ea060' : '#d03a3a'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.8 * k; c.lineCap = 'round'; c.beginPath(); if (ok) { c.moveTo(ix - 3.5 * k, iy); c.lineTo(ix - 1 * k, iy + 3 * k); c.lineTo(ix + 4 * k, iy - 3 * k); } else { c.moveTo(ix - 3 * k, iy - 3 * k); c.lineTo(ix + 3 * k, iy + 3 * k); c.moveTo(ix + 3 * k, iy - 3 * k); c.lineTo(ix - 3 * k, iy + 3 * k); } c.stroke();
          Art.text(c, (ok ? 'DA: ' : 'NU: ') + s, x0 + 26 * k, iy, { size: fz, align: 'left', weight: 700, halo: false, color: '#fff' }); });
      } }
  ];
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  items.forEach((it, i) => { it.y = i + 1; it.chip = 'Pasul ' + (i + 1) + ' din ' + items.length; });

  Evo.module({ id: 'germs', title: 'Microbii și mâinile murdare', sub: 'Cum intră microbii în corp și cum ne ferim',
    intro: 'De ce nu băgăm mâinile sau lucrurile de pe jos în gură? Apasă <b>Următor ›</b>: vezi cum ajung microbii pe mâini, cum intră în corp, ce boli fac (burta, viermișorii, <b>hepatita A și îngălbeneala</b>) și cum îi învingem cu <b>apă și săpun</b>.',
    hold: 10, thumb: 1, items });
})();
