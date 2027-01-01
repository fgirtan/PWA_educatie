/* Evoluția avioanelor — de la balonul cu aer cald la avionul solar (cu Traian Vuia, Aurel Vlaicu și Henri Coandă). Fără sunet. */
(function () {
  const H = Evo.H, S = (c, a) => Art.shade(c, a);
  /* fundal de zbor: cer, nori care trec, dealuri și sol care curg */
  function flyBg(c, W, Hh, k, t, gy, o) {
    o = o || {}; H.sky(c, W, Hh, o.top || '#4a8ee0', o.bot || '#d4ecfb');
    if (o.sun) { const g = c.createRadialGradient(o.sun[0], o.sun[1], 0, o.sun[0], o.sun[1], 60 * k); g.addColorStop(0, 'rgba(255,240,200,0.95)'); g.addColorStop(0.2, 'rgba(255,220,150,0.6)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, Hh); }
    H.clouds(c, W, k, t, o.sp || 20, 10 * k, gy - 60 * k, 6, o.ca);
    if (o.ground !== false) { const off = t * (o.sp || 20) * k; H.hills(c, W, gy - 6 * k, 10 * k, o.hill || '#8aa878', 1, off * 0.4); H.hills(c, W, gy + 6 * k, 6 * k, o.hill2 || '#6a9a58', 4, off * 0.7); H.ground(c, W, Hh, gy + 8 * k, o.g1 || '#6a9a50', o.g2 || '#4a7a3a'); H.tufts(c, W, Hh, gy + 8 * k, k, t, o.sp || 20, 'rgba(40,70,30,0.5)'); }
  }
  /* desenează în coordonate „k”: originea în (x,y), 1 unitate = k px */
  function at(c, x, y, k, fn) { c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round'; fn(c); c.restore(); }
  function stars(c, W, h, n, seed) { let s = seed || 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(r() * W, r() * h, r() * 1.1 + 0.3, 0, 7); c.fill(); } }
  function sea(c, W, Hh, y, k, t, sp, a, b) { const g = c.createLinearGradient(0, y, 0, Hh); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, y, W, Hh - y); c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = Math.max(1, k); for (let r = 0; r < 5; r++) { const yy = y + (r + 0.5) * (Hh - y) / 5, L = (14 + r * 6) * k, off = (t * sp * k * (0.5 + r * 0.25)) % (L * 3); c.beginPath(); for (let x = -off + (r * 17) % 30; x < W; x += L * 3) { c.moveTo(x, yy); c.quadraticCurveTo(x + L / 2, yy - 2 * k, x + L, yy); } c.stroke(); } }
  function curve(c, W, Hh, y, k, col, atm) { c.fillStyle = atm || 'rgba(140,190,255,0.35)'; c.beginPath(); c.ellipse(W / 2, y + W * 1.2, W * 1.3, W * 1.2 + 8 * k, 0, Math.PI, 0); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(W / 2, y + W * 1.2 + 6 * k, W * 1.3, W * 1.2, 0, Math.PI, 0); c.fill(); }
  function flame(c, x, y, len, w, t, cols) { const f = 1 + Math.sin(t * 30) * 0.08 + Math.sin(t * 47) * 0.05; (cols || ['rgba(255,140,40,0.85)', 'rgba(255,230,120,0.95)']).forEach((col, i) => { const L = len * f * (1 - i * 0.45), ww = w * (1 - i * 0.4); c.beginPath(); c.moveTo(x, y - ww); c.quadraticCurveTo(x - L * 0.6, y - ww * 0.8, x - L, y); c.quadraticCurveTo(x - L * 0.6, y + ww * 0.8, x, y + ww); c.closePath(); c.fillStyle = col; c.fill(); }); }

  const items = [
    { y: 1783, n: 'Balonul cu aer cald', lab: 'Frații Montgolfier', cam: 1.1, zoom: 0.8, thumbY: 0.5,
      t: 'Frații Montgolfier, din Franța, au observat că aerul cald urcă. Au făcut un balon uriaș din pânză și hârtie și au aprins un foc sub el. Primii pasageri au fost o oaie, o rață și un cocoș! Apoi, pe 21 noiembrie 1783, doi oameni au zburat peste Paris. Balonul nu are motor: merge încotro îl duce vântul.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#6aa4e0', '#f4e4c8'); H.clouds(c, W, k, t, 4, 14 * k, gy - 70 * k, 5);
        /* acoperișurile Parisului */
        for (let i = 0; i < 16; i++) { const x = (i / 15) * W, w = W / 13, h = (18 + ((i * 37) % 22)) * k; c.fillStyle = i % 2 ? '#d8c8a8' : '#cbb894'; c.fillRect(x - w / 2, gy + 20 * k - h, w, h + 30 * k); c.fillStyle = '#5a6a7a'; c.beginPath(); c.moveTo(x - w / 2 - 2, gy + 20 * k - h); c.lineTo(x, gy + 20 * k - h - 12 * k); c.lineTo(x + w / 2 + 2, gy + 20 * k - h); c.fill(); c.fillStyle = '#3a4a5a'; for (let j = 0; j < 2; j++) c.fillRect(x - w * 0.3 + j * w * 0.36, gy + 26 * k - h, w * 0.16, 8 * k); }
        const bob = Math.sin(t * 0.5) * 5 * k, dx = Math.sin(t * 0.13) * 30 * k;
        at(c, cx + dx, gy - 22 * k + bob, k * 0.95, (c) => {
          c.strokeStyle = '#5a4a3a'; c.lineWidth = 0.7; c.beginPath(); for (const x of [-12, -4, 4, 12]) { c.moveTo(x * 1.2, -2); c.lineTo(x, 8); } c.stroke();
          const env = () => { c.beginPath(); c.moveTo(-14, -2); c.bezierCurveTo(-30, -14, -44, -38, -42, -60); c.arc(0, -60, 42, Math.PI, 0); c.bezierCurveTo(44, -38, 30, -14, 14, -2); c.closePath(); };
          env(); const g = c.createLinearGradient(-42, 0, 42, 0); g.addColorStop(0, '#1a3478'); g.addColorStop(0.4, '#3a62c8'); g.addColorStop(1, '#14285a'); c.fillStyle = g; c.fill();
          c.save(); env(); c.clip();
          for (const [y, h] of [[-26, 7], [-70, 6], [-46, 3]]) { c.fillStyle = '#e8b83a'; c.fillRect(-50, y, 100, h); }
          c.fillStyle = '#f2c84a'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * 11, -58, 3, 0, 7); c.fill(); }
          c.strokeStyle = '#e8b83a'; c.lineWidth = 1.2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 9, -16); c.quadraticCurveTo(i * 9 + 3, -21, i * 9, -24); c.stroke(); }
          c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.ellipse(-18, -70, 10, 22, 0.3, 0, 7); c.fill();
          c.restore(); env(); c.strokeStyle = '#0e1c40'; c.lineWidth = 1; c.stroke();
          /* galeria cu doi oameni și focul */
          c.fillStyle = '#8a5a2a'; c.fillRect(-18, 6, 36, 6); c.strokeStyle = '#4a2a10'; c.lineWidth = 0.8; c.strokeRect(-18, 6, 36, 6);
          for (const [x, col] of [[-12, '#7a2a2a'], [11, '#2a4a7a']]) { c.fillStyle = col; c.fillRect(x - 2.5, 0, 5, 7); c.fillStyle = '#e0b090'; c.beginPath(); c.arc(x, -2, 2.6, 0, 7); c.fill(); c.fillStyle = '#e8e8e0'; c.fillRect(x - 3, -5.5, 6, 1.5); }
          const f = 1 + Math.sin(t * 9) * 0.1; c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createRadialGradient(0, 2, 0, 0, 2, 16); lg.addColorStop(0, 'rgba(255,170,60,0.7)'); lg.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = lg; c.beginPath(); c.arc(0, 2, 16, 0, 7); c.fill(); c.restore();
          c.fillStyle = '#f08a2a'; c.beginPath(); c.moveTo(-4, 6); c.quadraticCurveTo(-4, -2, 0, -6 * f); c.quadraticCurveTo(4, -2, 4, 6); c.fill(); c.fillStyle = '#ffd04a'; c.beginPath(); c.moveTo(-2, 6); c.quadraticCurveTo(-2, 1, 0, -2 * f); c.quadraticCurveTo(2, 1, 2, 6); c.fill();
        });
        c.strokeStyle = 'rgba(40,40,50,0.7)'; c.lineWidth = 1.2; for (const [bx, by] of [[cx - 140 * k, gy - 90 * k], [cx - 126 * k, gy - 84 * k]]) { const fl = Math.sin(t * 6 + bx) * 3 * k; c.beginPath(); c.moveTo(bx - 6 * k, by + fl); c.quadraticCurveTo(bx - 3 * k, by - 3 * k, bx, by); c.quadraticCurveTo(bx + 3 * k, by - 3 * k, bx + 6 * k, by + fl); c.stroke(); }
      } },
    { y: 1891, n: 'Planorul lui Otto Lilienthal', lab: 'Otto Lilienthal', zoom: 1.2, thumbY: 0.45,
      t: 'Inginerul german Otto Lilienthal a studiat cum zboară păsările și a construit planoare cu aripi ca de liliac. Alerga la vale, se arunca în vânt și plutea, ținându-se de aripă și mutându-și picioarele ca să cârmească. A făcut peste 2.000 de zboruri și a arătat lumii că o aripă poate ține un om în aer.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#5a9ae0', '#e4f0f8'); H.clouds(c, W, k, t, 3, 10 * k, gy - 70 * k, 5);
        H.hills(c, W, gy - 4 * k, 8 * k, '#a8c090', 2); H.ground(c, W, Hh, gy + 4 * k, '#8ab070', '#5a8a48');
        c.beginPath(); c.moveTo(0, gy - 70 * k); c.quadraticCurveTo(cx - 110 * k, gy - 66 * k, cx - 40 * k, gy + 10 * k); c.lineTo(0, Hh); c.closePath(); H.fill(c, '#7aa060', gy - 70 * k, Hh, false);
        H.person(c, cx - 175 * k, gy - 62 * k, 26 * k, t, { pose: 'wave', shirt: '#5a4a3a', pants: '#3a3a3a', hairStyle: 'short', beard: 0.6 });
        const ox = cx + Math.sin(t * 0.3) * 50 * k, oy = gy - 62 * k + Math.sin(t * 0.6) * 4 * k;
        at(c, ox, oy, k, (c) => {
          c.rotate(-0.04 + Math.sin(t * 0.6) * 0.03);
          /* coada în spate */
          c.fillStyle = '#efe6d2'; c.strokeStyle = '#8a7a5a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-6, -4); c.lineTo(-58, -6); c.stroke(); c.beginPath(); c.moveTo(-50, -6); c.quadraticCurveTo(-62, -20, -70, -18); c.lineTo(-66, -4); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-62, -6, 12, 3, 0, 0, 7); c.fill(); c.stroke();
          /* aripile de liliac, cu nervuri */
          for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(sd * 30, -20, sd * 72, -12); const sc = [[62, -4], [50, 0], [38, 1], [26, 2], [12, 2]]; for (const [x, y] of sc) c.quadraticCurveTo(sd * (x + 7), y - 7, sd * x, y); c.lineTo(0, 0); c.closePath(); const g = c.createLinearGradient(0, -20, 0, 4); g.addColorStop(0, '#fbf6e8'); g.addColorStop(1, '#d8cdb0'); c.fillStyle = g; c.fill(); c.strokeStyle = '#8a7a5a'; c.lineWidth = 0.9; c.stroke();
            c.strokeStyle = 'rgba(110,90,60,0.7)'; c.lineWidth = 0.6; c.beginPath(); for (const [x, y] of [[72, -12], [62, -4], [50, 0], [38, 1], [26, 2]]) { c.moveTo(0, -3); c.quadraticCurveTo(sd * x * 0.5, -14, sd * x, y); } c.stroke(); }
          c.strokeStyle = '#6a4a2a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-9, 2); c.lineTo(9, 2); c.stroke();
        });
        H.person(c, ox, oy + 30 * k, 30 * k, t, { anchor: 'hip', pose: 'stand', reachL: [ox - 8 * k, oy + 2 * k], reachR: [ox + 8 * k, oy + 2 * k], legL: 0.25 + Math.sin(t * 0.6) * 0.15, legR: -0.1, kneeL: 0.3, kneeR: 0.2, shirt: '#e8e2d4', pants: '#4a4036', hairStyle: 'short', beard: 0.5 });
      } },
    { y: 1903, n: 'Frații Wright', lab: 'Flyer, primul avion cu motor', zoom: 1.1, thumbY: 0.45, kmh: 48,
      t: 'Pe 17 decembrie 1903, în SUA, Orville și Wilbur Wright au zburat primii cu un avion cu motor pe care îl puteau și conduce. Primul zbor a durat 12 secunde și a avut 37 de metri, cam cât un bloc de zece etaje culcat. Avionul pornea de pe o șină de lemn, ajutat de vântul puternic din față.',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 14, hill: '#e8d8b0', hill2: '#dccaa0', g1: '#e8d4a0', g2: '#c8b080' });
        c.fillStyle = '#5a8ac0'; c.fillRect(0, gy - 8 * k, W, 4 * k);
        const oy = gy - 42 * k + Math.sin(t * 1.6) * 3 * k;
        H.shadow(c, cx, gy + 22 * k, 60 * k, 4 * k, 0.15);
        at(c, cx, oy, k, (c) => {
          c.rotate(Math.sin(t * 1.6) * 0.025);
          const wing = (y, sh) => { c.beginPath(); c.moveTo(-78, y); c.lineTo(66, y); c.lineTo(78, y + 7); c.lineTo(-66, y + 7); c.closePath(); const g = c.createLinearGradient(0, y, 0, y + 7); g.addColorStop(0, S('#efe2c0', sh)); g.addColorStop(1, S('#d4c49a', sh)); c.fillStyle = g; c.fill(); c.strokeStyle = '#8a7048'; c.lineWidth = 0.8; c.stroke(); c.strokeStyle = 'rgba(138,112,72,0.5)'; c.lineWidth = 0.5; c.beginPath(); for (let x = -70; x <= 70; x += 7) { c.moveTo(x - 6, y); c.lineTo(x + 6, y + 7); } c.stroke(); };
          wing(-24, 0.05);
          c.strokeStyle = '#6a5030'; c.lineWidth = 1; c.beginPath(); for (const x of [-64, -44, -24, 24, 44, 64]) { c.moveTo(x, -17); c.lineTo(x - 4, 2); } c.stroke();
          c.strokeStyle = 'rgba(80,70,60,0.5)'; c.lineWidth = 0.4; c.beginPath(); for (const x of [-64, -44, -24, 24, 44]) { c.moveTo(x, -17); c.lineTo(x + 16, 2); c.moveTo(x + 20, -17); c.lineTo(x - 4, 2); } c.stroke();
          H.prop(c, -30, -8, 13, t, 30, '#8a6a3a'); H.prop(c, 30, -8, 13, t + 0.2, 30, '#8a6a3a');
          wing(2, -0.05);
          /* elevatorul în față și cârma în spate */
          c.strokeStyle = '#6a5030'; c.lineWidth = 1; c.beginPath(); c.moveTo(6, 4); c.lineTo(92, -2); c.moveTo(6, -20); c.lineTo(92, -6); c.stroke();
          c.beginPath(); c.moveTo(86, -8); c.lineTo(112, -8); c.lineTo(116, -4); c.lineTo(90, -4); c.closePath(); c.fillStyle = '#e8dab6'; c.fill(); c.strokeStyle = '#8a7048'; c.lineWidth = 0.7; c.stroke();
          c.strokeStyle = '#6a5030'; c.beginPath(); c.moveTo(-6, -2); c.lineTo(-96, -8); c.stroke(); c.beginPath(); Art.roundRectPath(c, -104, -22, 8, 24, 2); c.fillStyle = '#e8dab6'; c.fill(); c.strokeStyle = '#8a7048'; c.stroke();
          /* pilotul, culcat pe aripa de jos */
          c.fillStyle = '#2a2a30'; c.beginPath(); c.ellipse(4, 1, 14, 3.4, 0, 0, 7); c.fill(); c.fillStyle = '#d8a882'; c.beginPath(); c.arc(18, -1, 3.2, 0, 7); c.fill(); c.fillStyle = '#2a2a2a'; c.fillRect(15, -4.6, 7, 2);
        });
        H.person(c, cx - 150 * k + Math.sin(t * 0.6) * 20 * k, gy + 26 * k, 28 * k, t, { pose: 'walk', shirt: '#3a3a40', pants: '#2a2a30', hairStyle: 'short', seed: 2 });
      } },
    { y: 1906, n: 'Traian Vuia', lab: 'Vuia I', ro: true, zoom: 1.1, thumbY: 0.55,
      t: 'Traian Vuia, născut în Banat, a construit avionul „Vuia I”. Pe 18 martie 1906, lângă Paris, a decolat doar cu puterea motorului și pe roțile lui: fără șină, fără catapultă și fără vânt care să-l ajute, la fel ca avioanele de azi! A zburat cam 12 metri, la un metru deasupra solului. Avionul lui avea roți cu cauciucuri umflate, ca o bicicletă, idee folosită apoi de toate avioanele.',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 10, ground: true });
        const hop = Math.max(0, Math.sin(t * 0.7)) * 16 * k, base = gy + 22 * k - hop;
        H.shadow(c, cx, gy + 23 * k, 70 * k * (1 - hop / (60 * k)), 4 * k, 0.2);
        at(c, cx, base, k, (c) => {
          const rot = t * 5;
          /* aripa de liliac (mare, deasupra) */
          c.beginPath(); c.moveTo(-60, -52); c.quadraticCurveTo(-10, -74, 40, -58); c.quadraticCurveTo(30, -50, 20, -50); for (let i = 0; i < 5; i++) { const x = 20 - i * 18; c.quadraticCurveTo(x - 9, -42, x - 18, -50); } c.closePath(); H.fill(c, '#e4d6b4', -74, -42, '#7a6a4a', 0.9);
          c.strokeStyle = 'rgba(90,70,40,0.6)'; c.lineWidth = 0.6; c.beginPath(); for (let i = 0; i <= 5; i++) { const x = 30 - i * 18; c.moveTo(-10, -66); c.lineTo(x, -51); } c.stroke();
          /* cadrul din țeavă de oțel */
          c.strokeStyle = '#4a4a52'; c.lineWidth = 2; c.beginPath(); c.moveTo(-50, -14); c.lineTo(46, -14); c.moveTo(-44, -14); c.lineTo(-30, -52); c.moveTo(36, -14); c.lineTo(18, -54); c.moveTo(-10, -14); c.lineTo(-10, -60); c.moveTo(-50, -14); c.lineTo(-74, -22); c.stroke();
          c.lineWidth = 0.6; c.beginPath(); c.moveTo(-44, -14); c.lineTo(18, -54); c.moveTo(36, -14); c.lineTo(-30, -52); c.stroke();
          /* cârma în spate */
          c.beginPath(); c.moveTo(-74, -34); c.lineTo(-90, -38); c.lineTo(-92, -14); c.lineTo(-74, -16); c.closePath(); H.fill(c, '#e4d6b4', -38, -14, '#7a6a4a', 0.8);
          /* motorul și elicea în față */
          c.beginPath(); Art.roundRectPath(c, 36, -26, 16, 14, 3); H.fill(c, '#6a6a72', -26, -12);
          c.fillStyle = '#4a4a50'; c.fillRect(52, -21, 4, 4);
          H.prop(c, 58, -19, 22, t, 32, '#7a5030');
          /* pilotul, așezat */
          H.person(c, 0, -15, 22, t, { pose: 'sit', anchor: 'seat', turn: 0.9, shirt: '#3a3a48', pants: '#2a2a30', hairStyle: 'short', beard: 0.8, reachL: [12, -22], reachR: [14, -21] });
          /* patru roți cu cauciucuri (se văd două) */
          c.strokeStyle = '#4a4a52'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-36, -14); c.lineTo(-36, -8); c.moveTo(30, -14); c.lineTo(30, -8); c.stroke();
          H.wheel(c, -36, -9, 9, rot, { spokes: 12, rim: 0.78, col: '#b8b8b8', spokeW: 0.03 }); H.wheel(c, 30, -9, 9, rot, { spokes: 12, rim: 0.78, col: '#b8b8b8', spokeW: 0.03 });
        });
        H.person(c, cx + 150 * k, gy + 26 * k, 26 * k, t, { pose: 'wave', shirt: '#6a4a3a', pants: '#2a2a2a', hairStyle: 'short', seed: 3 });
        H.person(c, cx + 172 * k, gy + 27 * k, 24 * k, t, { shirt: '#8a3a4a', skirt: true, hairStyle: 'bun', seed: 5 });
      } },
    { y: 1910, n: 'Aurel Vlaicu', lab: 'Vlaicu I, la București', ro: true, zoom: 1.1, thumbY: 0.5,
      t: 'Aurel Vlaicu, din Transilvania, și-a desenat și construit singur avioanele. Pe 17 iunie 1910 a zburat la București, pe câmpul de la Cotroceni, cu „Vlaicu I”, avion făcut în țară. În 1912, la un mare concurs de aviație de la Viena, a câștigat mai multe premii, întrecându-i pe piloți renumiți. A murit în 1913, când încerca să treacă munții Carpați cu avionul.',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 18 });
        const oy = gy - 46 * k + Math.sin(t * 1.3) * 4 * k;
        at(c, cx, oy, k, (c) => {
          c.rotate(Math.sin(t * 1.3) * 0.02);
          /* fuzelajul: un tub lung de aluminiu */
          c.strokeStyle = '#b8bcc4'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-96, -6); c.lineTo(44, -2); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-96, -7); c.lineTo(44, -3); c.stroke();
          /* ampenajul */
          c.beginPath(); c.moveTo(-84, -8); c.lineTo(-100, -26); c.lineTo(-106, -24); c.lineTo(-100, -5); c.closePath(); H.fill(c, '#efe6cc', -26, -5, '#8a7a5a', 0.8);
          c.beginPath(); c.ellipse(-92, -5, 14, 3, 0, 0, 7); H.fill(c, '#e6dcc0', -8, -2, '#8a7a5a', 0.8);
          /* aripa înaltă, curbată */
          c.beginPath(); c.moveTo(-34, -30); c.quadraticCurveTo(0, -44, 34, -32); c.quadraticCurveTo(0, -36, -34, -26); c.closePath(); H.fill(c, '#f4ecd4', -44, -26, '#8a7a5a', 0.9);
          c.beginPath(); c.ellipse(0, -33, 36, 9, 0, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = 'rgba(120,100,70,0.5)'; c.lineWidth = 0.6; c.stroke();
          c.strokeStyle = '#7a7a82'; c.lineWidth = 0.8; c.beginPath(); for (const x of [-26, -10, 10, 26]) { c.moveTo(x, -31); c.lineTo(x * 0.3, -4); } c.stroke();
          /* motorul și elicea */
          c.beginPath(); c.arc(40, -4, 7, 0, 7); H.fill(c, '#7a7a82', -11, 3); c.fillStyle = '#5a5a60'; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + t * 8; c.beginPath(); c.arc(40 + Math.cos(a) * 5, -4 + Math.sin(a) * 5, 1.5, 0, 7); c.fill(); }
          H.prop(c, 49, -4, 20, t, 34, '#8a5a30');
          /* pilotul */
          c.fillStyle = '#3a3a44'; c.beginPath(); c.ellipse(4, -8, 6, 4, 0, 0, 7); c.fill(); c.fillStyle = '#d8a882'; c.beginPath(); c.arc(6, -15, 3.4, 0, 7); c.fill(); c.fillStyle = '#4a3a2a'; c.beginPath(); c.arc(6, -16.2, 3.6, Math.PI, 0); c.fill();
          /* trenul de aterizare */
          c.strokeStyle = '#6a6a72'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(10, -2); c.lineTo(6, 12); c.moveTo(22, -2); c.lineTo(6, 12); c.stroke(); H.wheel(c, 6, 13, 6, t * 3, { spokes: 10, rim: 0.75, spokeW: 0.04 });
        });
        /* mulțimea de pe câmp */
        for (let i = 0; i < 9; i++) { const x = (((i * 47 - t * 18) % (W + 60)) + W + 60) % (W + 60) - 30, col = ['#6a3a3a', '#3a4a6a', '#5a5a3a', '#7a5a7a'][i % 4]; c.fillStyle = col; c.fillRect(x - 3 * k, gy + 10 * k, 6 * k, 10 * k); c.fillStyle = '#d8a882'; c.beginPath(); c.arc(x, gy + 8 * k, 2.6 * k, 0, 7); c.fill(); c.fillStyle = '#2a2a2a'; c.fillRect(x - 3.4 * k, gy + 4.6 * k, 6.8 * k, 1.6 * k); }
      } },
    { y: 1910, n: 'Henri Coandă', lab: 'Coandă-1910, la Salonul de la Paris', ro: true, zoom: 1.1, thumbY: 0.62,
      t: 'Henri Coandă, născut la București, a construit avionul „Coandă-1910”, fără elice: un motor învârtea un ventilator ascuns în botul avionului, care sufla aerul cu putere spre spate. Este considerat primul avion cu reacție din lume și a fost arătat la Salonul Aeronautic de la Paris, în 1910. Tot Coandă a descoperit „efectul Coandă”: apa și aerul se lipesc de o suprafață curbată. Încearcă: ține dosul unei linguri sub jetul de la robinet! Aeroportul din Otopeni îi poartă numele.',
      draw(c, W, Hh, k, t, gy, cx) {
        /* hala expoziției: arcade de fier și acoperiș de sticlă */
        H.sky(c, W, Hh, '#c8d8e0', '#efe8d8');
        c.strokeStyle = 'rgba(70,80,90,0.55)'; c.lineWidth = Math.max(1, 2 * k); for (let i = -3; i <= 3; i++) { const x = cx + i * 70 * k; c.beginPath(); c.moveTo(x - 35 * k, gy); c.lineTo(x - 35 * k, gy - 70 * k); c.quadraticCurveTo(x, gy - 130 * k, x + 35 * k, gy - 70 * k); c.lineTo(x + 35 * k, gy); c.stroke(); }
        c.strokeStyle = 'rgba(70,80,90,0.25)'; c.lineWidth = 1; c.beginPath(); for (let y = 10 * k; y < gy - 60 * k; y += 12 * k) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
        H.ground(c, W, Hh, gy, '#b8a888', '#8a7a60'); c.strokeStyle = 'rgba(80,60,40,0.25)'; c.beginPath(); for (let x = 0; x < W; x += 24 * k) { c.moveTo(x, gy); c.lineTo(x - 30 * k, Hh); } c.stroke();
        H.shadow(c, cx, gy + 18 * k, 90 * k, 6 * k, 0.25);
        at(c, cx, gy + 14 * k, k, (c) => {
          /* aripile (sus și jos) */
          c.beginPath(); Art.roundRectPath(c, -36, -58, 70, 5, 2.5); H.fill(c, '#d8c49a', -58, -53, '#7a6440', 0.8);
          c.strokeStyle = '#7a6440'; c.lineWidth = 1.2; c.beginPath(); for (const x of [-26, 20]) { c.moveTo(x, -53); c.lineTo(x + 4, -26); } c.stroke();
          /* fuzelajul de lemn lăcuit, ascuțit spre coadă */
          c.beginPath(); c.moveTo(52, -42); c.quadraticCurveTo(54, -24, 48, -18); c.lineTo(-40, -26); c.lineTo(-96, -32); c.lineTo(-96, -38); c.lineTo(-40, -44); c.closePath(); H.fill(c, '#b07a3a', -46, -18, '#5a3a18', 1);
          c.strokeStyle = 'rgba(90,55,20,0.35)'; c.lineWidth = 0.5; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(48, -38 + i * 5); c.lineTo(-90, -36 + i * 1.2); } c.stroke();
          /* coada cruciformă */
          c.beginPath(); c.moveTo(-78, -38); c.lineTo(-96, -58); c.lineTo(-102, -56); c.lineTo(-98, -36); c.closePath(); H.fill(c, '#c89a5a', -58, -36, '#5a3a18', 0.8);
          c.beginPath(); c.moveTo(-78, -30); c.lineTo(-98, -16); c.lineTo(-102, -18); c.lineTo(-98, -32); c.closePath(); H.fill(c, '#c89a5a', -32, -16, '#5a3a18', 0.8);
          /* aripa de jos */
          c.beginPath(); Art.roundRectPath(c, -30, -28, 58, 5, 2.5); H.fill(c, '#d8c49a', -28, -23, '#7a6440', 0.8);
          /* botul: carcasa rotundă cu ventilatorul care se învârte (aici e „motorul cu reacție”) */
          c.beginPath(); c.ellipse(52, -30, 7, 13, 0, 0, 7); H.fill(c, '#8a8a92', -43, -17, '#3a3a40', 1);
          c.save(); c.beginPath(); c.ellipse(53, -30, 5, 10.5, 0, 0, 7); c.fillStyle = '#26262c'; c.fill(); c.clip(); c.strokeStyle = '#9a9aa2'; c.lineWidth = 1; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t * 3; c.beginPath(); c.moveTo(53, -30); c.lineTo(53 + Math.cos(a) * 5, -30 + Math.sin(a) * 10.5); c.stroke(); } c.restore();
          c.fillStyle = '#5a5a60'; c.beginPath(); c.arc(53, -30, 1.6, 0, 7); c.fill();
          /* plăcile de pe laterale, unde ieșeau gazele */
          c.fillStyle = '#6a6a70'; c.fillRect(20, -36, 22, 3); c.fillRect(20, -27, 22, 3);
          /* roțile */
          c.strokeStyle = '#4a4a50'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(24, -20); c.lineTo(28, -8); c.moveTo(34, -20); c.lineTo(28, -8); c.stroke(); H.wheel(c, 28, -7, 7, 0, { spokes: 12, rim: 0.78, spokeW: 0.03 }); c.strokeStyle = '#4a4a50'; c.beginPath(); c.moveTo(-90, -32); c.lineTo(-94, -4); c.stroke();
          /* plăcuța expoziției */
          c.fillStyle = '#5a3a20'; c.fillRect(66, -14, 2, 14); c.beginPath(); Art.roundRectPath(c, 58, -24, 26, 11, 2); c.fillStyle = '#f4ecd6'; c.fill(); c.strokeStyle = '#5a3a20'; c.lineWidth = 0.8; c.stroke(); c.fillStyle = '#3a2a1a'; c.font = '700 4px sans-serif'; c.textAlign = 'center'; c.fillText('COANDĂ', 71, -18.5); c.fillText('1910', 71, -14.5);
        });
        H.person(c, cx - 150 * k, gy + 26 * k, 30 * k, t, { shirt: '#2a2a34', pants: '#2a2a34', hairStyle: 'side', seed: 1, look: 1 });
        H.person(c, cx + 140 * k, gy + 27 * k, 28 * k, t, { shirt: '#7a3a4a', skirt: true, hairStyle: 'bun', seed: 4, flip: true });
        H.person(c, cx + 170 * k, gy + 27 * k, 18 * k, t, { age: 'child', shirt: '#3a6aa0', hairStyle: 'short', seed: 6, flip: true });
      } },
    { y: 1927, n: 'Peste Oceanul Atlantic', lab: 'Charles Lindbergh', zoom: 1.1, thumbY: 0.5, kmh: 200,
      t: 'Charles Lindbergh a zburat singur și fără oprire peste Oceanul Atlantic: de la New York la Paris, în 33 de ore și jumătate, fără să doarmă. Avionul lui, „Spirit of St. Louis”, avea un rezervor uriaș de benzină chiar în fața pilotului, așa că Lindbergh nu vedea drept înainte: se uita pe geamurile laterale sau printr-un periscop!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#0c1838', '#3a3a6a'); stars(c, W, gy - 20 * k, 50, 7);
        c.fillStyle = '#f4f0dc'; c.beginPath(); c.arc(cx + 150 * k, gy - 100 * k, 12 * k, 0, 7); c.fill(); c.fillStyle = '#0c1838'; c.beginPath(); c.arc(cx + 156 * k, gy - 103 * k, 11 * k, 0, 7); c.fill();
        sea(c, W, Hh, gy - 4 * k, k, t, 30, '#1a2a50', '#0a142a');
        c.strokeStyle = 'rgba(244,240,220,0.3)'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(cx + 120 * k, gy + 4 * k); c.lineTo(cx + 180 * k, gy + 4 * k); c.stroke();
        const oy = gy - 50 * k + Math.sin(t * 1.2) * 3 * k;
        at(c, cx, oy, k, (c) => {
          c.rotate(Math.sin(t * 1.2) * 0.02);
          /* aripa înaltă */
          c.beginPath(); Art.roundRectPath(c, -22, -24, 52, 6, 3); H.fill(c, '#c8ccd2', -24, -18, '#6a6e78', 0.8);
          /* fuzelajul argintiu */
          c.beginPath(); c.moveTo(36, -18); c.quadraticCurveTo(44, -10, 38, -2); c.lineTo(-20, -6); c.lineTo(-78, -12); c.lineTo(-78, -16); c.lineTo(-20, -20); c.closePath(); H.fill(c, '#c8ccd4', -20, -2, '#5a5e68', 1);
          c.strokeStyle = 'rgba(90,94,104,0.5)'; c.lineWidth = 0.5; c.beginPath(); for (const x of [-4, 12, 26]) { c.moveTo(x, -19); c.lineTo(x, -4); } c.stroke();
          c.fillStyle = '#2a3048'; c.fillRect(-8, -17, 8, 5);
          c.beginPath(); c.moveTo(-66, -14); c.lineTo(-80, -30); c.lineTo(-86, -29); c.lineTo(-82, -13); c.closePath(); H.fill(c, '#c8ccd4', -30, -13, '#5a5e68', 0.8);
          c.beginPath(); c.ellipse(-76, -13, 12, 2.6, 0, 0, 7); H.fill(c, '#b8bcc4', -16, -10, '#5a5e68', 0.6);
          c.strokeStyle = '#6a6e78'; c.lineWidth = 1; c.beginPath(); c.moveTo(-12, -19); c.lineTo(-6, -4); c.moveTo(20, -19); c.lineTo(10, -4); c.stroke();
          /* motorul radial și elicea */
          c.beginPath(); c.ellipse(40, -10, 4, 9, 0, 0, 7); H.fill(c, '#8a8e96', -19, -1, '#3a3e48', 0.8);
          H.prop(c, 45, -10, 17, t, 36, '#9a9aa0');
          c.strokeStyle = '#5a5e68'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(6, -4); c.lineTo(10, 8); c.moveTo(22, -3); c.lineTo(10, 8); c.stroke(); H.wheel(c, 10, 9, 5, 0, { rim: 0.6 });
        });
      } },
    { y: 1936, n: 'Avionul de pasageri', lab: 'Douglas DC-3', zoom: 0.95, thumbY: 0.5, kmh: 370,
      t: 'Douglas DC-3 a fost unul dintre primele avioane de pasageri sigure și confortabile. Avea două motoare cu elice și lua cam 21 până la 32 de oameni. Datorită lui, oamenii au început să călătorească des cu avionul, nu doar piloții curajoși. Câteva DC-3 zboară și azi, după aproape 90 de ani!',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 26, top: '#3a86de', bot: '#cfe6fa' });
        const oy = gy - 52 * k + Math.sin(t * 1.1) * 3 * k;
        at(c, cx, oy, k, (c) => {
          c.rotate(Math.sin(t * 1.1) * 0.015);
          /* motorul din spate (aripa din partea cealaltă) */
          c.beginPath(); Art.roundRectPath(c, 6, 0, 30, 9, 4); H.fill(c, '#9aa0aa', 0, 9, '#5a5e68', 0.7); H.prop(c, 38, 4.5, 15, t + 0.3, 36, '#4a4a50');
          /* fuzelajul */
          c.beginPath(); c.moveTo(70, -6); c.quadraticCurveTo(72, 4, 60, 8); c.lineTo(-30, 8); c.quadraticCurveTo(-80, 4, -98, -6); c.lineTo(-96, -12); c.quadraticCurveTo(-60, -16, -30, -16); c.lineTo(48, -16); c.quadraticCurveTo(66, -15, 70, -6); c.closePath(); H.fill(c, '#d2d6de', -16, 8, '#5a5e68', 1);
          c.fillStyle = 'rgba(30,60,140,0.8)'; c.beginPath(); c.moveTo(68, -3); c.lineTo(-94, -6); c.lineTo(-94, -4); c.lineTo(68, 0); c.fill();
          c.fillStyle = '#2a3a5a'; c.beginPath(); c.moveTo(56, -14); c.lineTo(66, -9); c.lineTo(56, -9); c.closePath(); c.fill(); c.fillRect(46, -13, 7, 4);
          H.windows(c, -40, -11, 8, 10, 6, 5, '#2a3a5a');
          c.beginPath(); c.moveTo(-74, -11); c.lineTo(-92, -34); c.lineTo(-102, -33); c.lineTo(-98, -8); c.closePath(); H.fill(c, '#d2d6de', -34, -8, '#5a5e68', 0.9);
          c.beginPath(); c.ellipse(-90, -6, 16, 3, 0, 0, 7); H.fill(c, '#c2c6ce', -9, -3, '#5a5e68', 0.6);
          /* aripa și motorul din față */
          c.beginPath(); c.moveTo(30, 4); c.lineTo(-20, 6); c.lineTo(-24, 10); c.lineTo(28, 10); c.closePath(); H.fill(c, '#c2c6ce', 4, 10, '#5a5e68', 0.7);
          c.beginPath(); Art.roundRectPath(c, 12, 5, 32, 11, 5); H.fill(c, '#b8bcc6', 5, 16, '#4a4e58', 0.8); c.fillStyle = '#3a3a40'; c.beginPath(); c.ellipse(44, 10.5, 2.5, 5, 0, 0, 7); c.fill();
          H.prop(c, 46, 10.5, 18, t, 36, '#3a3a40');
        });
      } },
    { y: 1939, n: 'Primul avion cu turboreactor', lab: 'Heinkel He 178', zoom: 1.2, thumbY: 0.5, kmh: 600,
      t: 'Pe 27 august 1939, în Germania, a zburat Heinkel He 178, primul avion cu motor turboreactor: aerul intră prin bot, e comprimat, se amestecă cu combustibil și arde, iar gazele fierbinți ies prin spate și împing avionul înainte. Așa funcționează aproape toate avioanele mari de azi (vezi modulul „Motoarele avionului”).',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 46, hill: '#9ab080', hill2: '#7aa060' });
        const oy = gy - 50 * k + Math.sin(t * 1.4) * 3 * k;
        at(c, cx, oy, k, (c) => {
          c.rotate(Math.sin(t * 1.4) * 0.015);
          c.save(); c.globalCompositeOperation = 'lighter'; flame(c, -62, -4, 26, 4, t, ['rgba(255,120,40,0.35)', 'rgba(255,220,140,0.5)']); c.restore();
          c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { const ph = (t * 3 + i * 0.25) % 1; c.beginPath(); c.moveTo(-62 - ph * 50, -4 + Math.sin(ph * 12 + i) * 2); c.lineTo(-74 - ph * 50, -4 + Math.sin(ph * 12 + i + 1) * 2); c.stroke(); }
          c.beginPath(); c.moveTo(48, -4); c.quadraticCurveTo(48, -12, 34, -14); c.lineTo(-40, -10); c.lineTo(-62, -7); c.lineTo(-62, -1); c.lineTo(-40, 2); c.lineTo(34, 6); c.quadraticCurveTo(48, 4, 48, -4); c.closePath(); H.fill(c, '#b8bcc0', -14, 6, '#4a4e58', 1);
          c.beginPath(); c.ellipse(48, -4, 2.4, 6, 0, 0, 7); c.fillStyle = '#1a1a20'; c.fill();
          c.beginPath(); c.moveTo(22, -13); c.quadraticCurveTo(14, -21, 2, -13); c.closePath(); c.fillStyle = '#6a8ab0'; c.fill(); c.strokeStyle = '#3a4a5a'; c.lineWidth = 0.7; c.stroke();
          c.beginPath(); c.moveTo(-46, -9); c.lineTo(-58, -24); c.lineTo(-64, -23); c.lineTo(-60, -7); c.closePath(); H.fill(c, '#b8bcc0', -24, -7, '#4a4e58', 0.8);
          c.beginPath(); c.moveTo(16, -9); c.lineTo(-18, -8); c.lineTo(-22, -4); c.lineTo(14, -5); c.closePath(); H.fill(c, '#a8acb0', -9, -4, '#4a4e58', 0.7);
          c.strokeStyle = '#4a4e58'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(18, 4); c.lineTo(16, 13); c.stroke(); H.wheel(c, 16, 14, 4, 0, { rim: 0.6 });
        });
      } },
    { y: 1947, n: 'Mai repede decât sunetul', lab: 'Bell X-1', zoom: 1.2, thumbY: 0.5, kmh: 1100,
      t: 'Pe 14 octombrie 1947, pilotul Chuck Yeager a zburat cu avionul-rachetă Bell X-1 mai repede decât sunetul. Avionul avea forma unui glonț și era lansat din burta unui avion mai mare, sus în cer. Când un avion trece de viteza sunetului, jos, pe pământ, se aude o bubuitură puternică: „bang-ul sonic”.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#0e1e5a', '#7ab0e8'); curve(c, W, Hh, gy + 14 * k, k, '#5a8a6a');
        H.clouds(c, W, k, t, 60, gy - 6 * k, gy + 10 * k, 5, 0.6);
        const oy = gy - 60 * k + Math.sin(t * 1.5) * 2 * k;
        /* conul de șoc care pornește din bot */
        c.save(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = Math.max(1, 1.2 * k); c.beginPath(); c.moveTo(cx + 46 * k, oy - 4 * k); c.lineTo(cx - 120 * k, oy - 70 * k); c.moveTo(cx + 46 * k, oy - 4 * k); c.lineTo(cx - 120 * k, oy + 62 * k); c.stroke(); c.restore();
        H.speedLines(c, cx - 70 * k, oy - 4 * k, 60 * k, k, t, 6, 'rgba(255,255,255,0.4)');
        at(c, cx, oy, k, (c) => {
          c.save(); c.globalCompositeOperation = 'lighter'; for (const dy of [-6, -2, 2]) flame(c, -50, dy - 3, 24, 2.4, t + dy, ['rgba(120,170,255,0.6)', 'rgba(255,230,180,0.9)']); c.restore();
          c.beginPath(); c.moveTo(50, -4); c.quadraticCurveTo(30, -14, 0, -13); c.lineTo(-48, -10); c.lineTo(-50, 2); c.lineTo(0, 5); c.quadraticCurveTo(30, 6, 50, -4); c.closePath(); H.fill(c, '#f08a2a', -14, 6, '#8a4a10', 1);
          c.beginPath(); c.moveTo(18, -11); c.quadraticCurveTo(12, -16, 4, -12); c.closePath(); c.fillStyle = '#4a6a8a'; c.fill();
          c.beginPath(); c.moveTo(-34, -10); c.lineTo(-48, -28); c.lineTo(-54, -27); c.lineTo(-50, -9); c.closePath(); H.fill(c, '#f08a2a', -28, -9, '#8a4a10', 0.8);
          c.beginPath(); c.moveTo(8, -2); c.lineTo(-14, -1); c.lineTo(-18, 3); c.lineTo(6, 2); c.closePath(); H.fill(c, '#e07a20', -2, 3, '#8a4a10', 0.7);
          c.fillStyle = '#1a1a1a'; c.beginPath(); c.ellipse(-50, -4, 1.8, 6, 0, 0, 7); c.fill();
        });
      } },
    { y: 1969, n: 'Avionul „Jumbo”', lab: 'Boeing 747', zoom: 0.8, thumbY: 0.5, kmh: 900,
      t: 'Boeing 747, poreclit „Jumbo Jet”, a fost primul avion de pasageri cu două culoare între scaune. Cu „cocoașa” lui (un al doilea etaj, în față) și cu 4 motoare cu reacție, putea duce peste 400 de oameni. A făcut zborurile lungi mai ieftine, așa că mult mai mulți oameni au putut vizita lumea.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#2a6ed0', '#b8dcf8');
        /* deasupra norilor: o mare de nori care curge */
        for (let i = 0; i < 14; i++) { const span = W + 120 * k, x = (((i * 61 * k - t * 40 * k) % span) + span) % span - 60 * k; Art.cloud(c, x, gy + 10 * k + (i % 3) * 6 * k, (20 + (i % 4) * 4) * k, 0.95); }
        const oy = gy - 50 * k + Math.sin(t * 0.9) * 3 * k;
        at(c, cx, oy, k * 0.9, (c) => {
          c.rotate(Math.sin(t * 0.9) * 0.012);
          c.beginPath(); Art.roundRectPath(c, 10, 2, 26, 9, 4.5); H.fill(c, '#b8bcc6', 2, 11, '#5a5e68', 0.6); c.beginPath(); Art.roundRectPath(c, -22, 0, 24, 8, 4); H.fill(c, '#b8bcc6', 0, 8, '#5a5e68', 0.6);
          c.beginPath(); c.moveTo(100, -4); c.quadraticCurveTo(102, 6, 88, 10); c.lineTo(-60, 10); c.quadraticCurveTo(-100, 6, -116, -6); c.lineTo(-112, -12); c.quadraticCurveTo(-90, -16, -60, -16); c.lineTo(40, -16); c.quadraticCurveTo(60, -30, 82, -22); c.quadraticCurveTo(98, -14, 100, -4); c.closePath(); H.fill(c, '#f2f4f8', -30, 10, '#6a6e78', 1);
          c.fillStyle = '#2a5ab0'; c.beginPath(); c.moveTo(100, -2); c.lineTo(-112, -6); c.lineTo(-112, -3); c.lineTo(99, 2); c.fill();
          H.windows(c, -80, -11, 22, 7.6, 3.4, 4, '#2a3a5a'); H.windows(c, 50, -21, 4, 7, 3.4, 3.6, '#2a3a5a');
          c.fillStyle = '#1e2a40'; c.beginPath(); c.moveTo(86, -20); c.lineTo(94, -15); c.lineTo(85, -15); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(-86, -12); c.lineTo(-110, -46); c.lineTo(-122, -45); c.lineTo(-116, -8); c.closePath(); H.fill(c, '#f2f4f8', -46, -8, '#6a6e78', 0.9); c.fillStyle = '#2a5ab0'; c.beginPath(); c.moveTo(-104, -38); c.lineTo(-110, -46); c.lineTo(-122, -45); c.lineTo(-120, -36); c.fill();
          c.beginPath(); c.ellipse(-104, -6, 18, 3, 0, 0, 7); H.fill(c, '#d8dce4', -9, -3, '#6a6e78', 0.6);
          c.beginPath(); c.moveTo(24, 4); c.lineTo(-40, 8); c.lineTo(-46, 12); c.lineTo(22, 10); c.closePath(); H.fill(c, '#d8dce4', 4, 12, '#6a6e78', 0.7);
          for (const x of [14, -18]) { c.beginPath(); Art.roundRectPath(c, x, 10, 28, 11, 5.5); H.fill(c, '#c8ccd4', 10, 21, '#4a4e58', 0.8); c.fillStyle = '#2a2a30'; c.beginPath(); c.ellipse(x + 28, 15.5, 2.4, 5, 0, 0, 7); c.fill(); }
        });
      } },
    { y: 1976, n: 'Concorde, avionul supersonic', lab: 'Concorde', zoom: 0.85, thumbY: 0.5, kmh: 2180,
      t: 'Concorde a fost un avion de pasageri supersonic: zbura de două ori mai repede decât sunetul, foarte sus, unde cerul e aproape negru. De la Londra la New York ajungea în aproximativ 3 ore și jumătate, cam jumătate din timpul unui avion obișnuit. Botul lui se apleca la decolare și la aterizare, ca pilotul să vadă pista. A zburat până în 2003.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#0a1440', '#6aa0e0'); curve(c, W, Hh, gy + 10 * k, k, '#3a6aa0'); stars(c, W, gy * 0.4, 20, 9);
        const oy = gy - 56 * k + Math.sin(t * 1.2) * 2 * k;
        H.speedLines(c, cx - 110 * k, oy, 60 * k, k, t, 5, 'rgba(255,255,255,0.3)');
        at(c, cx, oy, k * 0.9, (c) => {
          c.rotate(Math.sin(t * 1.2) * 0.01);
          c.save(); c.globalCompositeOperation = 'lighter'; for (const x of [-30, -12]) flame(c, x - 20, 9, 14, 2, t, ['rgba(255,150,60,0.5)', 'rgba(255,230,160,0.7)']); c.restore();
          c.beginPath(); c.moveTo(-58, 2); c.lineTo(40, 2); c.lineTo(-30, 8); c.lineTo(-70, 8); c.closePath(); H.fill(c, '#dfe2e8', 2, 8, '#6a6e78', 0.7);
          for (const x of [-50, -32]) { c.beginPath(); Art.roundRectPath(c, x, 6, 22, 6, 1.5); H.fill(c, '#c8ccd4', 6, 12, '#4a4e58', 0.7); }
          c.beginPath(); c.moveTo(118, 0); c.lineTo(96, -6); c.lineTo(80, -8); c.lineTo(-90, -8); c.lineTo(-98, -4); c.lineTo(-90, 2); c.lineTo(80, 2); c.lineTo(100, 1); c.closePath(); H.fill(c, '#f6f7fa', -8, 2, '#6a6e78', 1);
          H.windows(c, -70, -5.5, 30, 5, 2, 2.6, '#2a3a5a');
          c.fillStyle = '#1e2a40'; c.beginPath(); c.moveTo(82, -8); c.lineTo(90, -6); c.lineTo(82, -5); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(-60, -8); c.lineTo(-86, -36); c.lineTo(-94, -36); c.lineTo(-92, -8); c.closePath(); H.fill(c, '#f6f7fa', -36, -8, '#6a6e78', 0.9);
          c.fillStyle = '#c8302a'; c.fillRect(-88, -30, 4, 6); c.fillStyle = '#2a4aa8'; c.fillRect(-84, -30, 3, 6);
        });
      } },
    { y: 2005, n: 'Cel mai mare avion de pasageri', lab: 'Airbus A380', zoom: 0.85, thumbY: 0.62, kmh: 900,
      t: 'Airbus A380 este cel mai mare avion de pasageri: are două etaje pe toată lungimea și poate lua până la 853 de oameni. Aripile lui au aproape 80 de metri de la un capăt la altul, mai mult decât lățimea unui teren de fotbal. Uită-te cât de mici par oamenii și autobuzul de lângă el!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#5a9ae0', '#e0eef8'); H.clouds(c, W, k, t, 4, 10 * k, gy - 90 * k, 5);
        c.fillStyle = '#9aa8b8'; c.fillRect(0, gy - 30 * k, W, 30 * k); c.fillStyle = 'rgba(120,170,220,0.7)'; for (let x = 0; x < W; x += 14 * k) c.fillRect(x, gy - 26 * k, 10 * k, 16 * k);
        c.fillStyle = '#6a7484'; c.fillRect(0, gy - 32 * k, W, 3 * k);
        H.ground(c, W, Hh, gy, '#8a9098', '#6a7078'); c.fillStyle = '#f2d24a'; c.fillRect(0, gy + 24 * k, W, 1.5 * k);
        at(c, cx, gy + 18 * k, k * 0.82, (c) => {
          H.shadow(c, 0, 4, 120, 5, 0.25);
          c.beginPath(); Art.roundRectPath(c, 22, -30, 34, 13, 6.5); H.fill(c, '#c8ccd4', -30, -17, '#5a5e68', 0.6); c.beginPath(); Art.roundRectPath(c, -26, -34, 32, 12, 6); H.fill(c, '#c8ccd4', -34, -22, '#5a5e68', 0.6);
          c.beginPath(); c.moveTo(120, -38); c.quadraticCurveTo(124, -18, 106, -12); c.lineTo(-80, -12); c.quadraticCurveTo(-130, -18, -146, -34); c.lineTo(-140, -42); c.quadraticCurveTo(-110, -64, -80, -66); c.lineTo(80, -66); c.quadraticCurveTo(116, -60, 120, -38); c.closePath(); H.fill(c, '#f4f6fa', -66, -12, '#6a6e78', 1.1);
          c.fillStyle = '#1a3a8a'; c.beginPath(); c.moveTo(120, -30); c.lineTo(-140, -36); c.lineTo(-138, -32); c.lineTo(118, -26); c.fill();
          H.windows(c, -100, -54, 26, 7.4, 3.4, 4, '#2a3a5a'); H.windows(c, -100, -42, 26, 7.4, 3.4, 4, '#2a3a5a');
          c.fillStyle = '#1e2a40'; c.beginPath(); c.moveTo(104, -56); c.lineTo(114, -50); c.lineTo(103, -50); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(-110, -50); c.lineTo(-140, -98); c.lineTo(-156, -96); c.lineTo(-148, -40); c.closePath(); H.fill(c, '#f4f6fa', -98, -40, '#6a6e78', 1); c.fillStyle = '#1a3a8a'; c.beginPath(); c.moveTo(-132, -86); c.lineTo(-140, -98); c.lineTo(-156, -96); c.lineTo(-152, -82); c.fill();
          c.beginPath(); c.moveTo(30, -20); c.lineTo(-50, -14); c.lineTo(-56, -9); c.lineTo(28, -12); c.closePath(); H.fill(c, '#d8dce4', -20, -9, '#6a6e78', 0.7);
          for (const x of [12, -30]) { c.beginPath(); Art.roundRectPath(c, x, -12, 34, 14, 7); H.fill(c, '#c8ccd4', -12, 2, '#4a4e58', 0.8); c.fillStyle = '#2a2a30'; c.beginPath(); c.ellipse(x + 34, -5, 2.6, 6.5, 0, 0, 7); c.fill(); }
          c.strokeStyle = '#4a4a50'; c.lineWidth = 2; c.beginPath(); c.moveTo(96, -12); c.lineTo(96, -2); c.moveTo(-10, -12); c.lineTo(-10, -2); c.moveTo(-40, -12); c.lineTo(-40, -2); c.stroke();
          for (const x of [96, -6, -14, -36, -44]) H.wheel(c, x, -1, 4, 0, { rim: 0.55 });
        });
        /* oameni și autobuzul, ca să vezi cât de mare e */
        const bx = cx + 130 * k; c.beginPath(); Art.roundRectPath(c, bx - 18 * k, gy + 8 * k, 36 * k, 11 * k, 2 * k); H.fill(c, '#e8e8e0', gy + 8 * k, gy + 19 * k, '#5a5a5a', 0.8); H.windows(c, bx - 16 * k, gy + 10 * k, 6, 5.6 * k, 4 * k, 3.5 * k, '#3a5a7a'); H.wheel(c, bx - 10 * k, gy + 19 * k, 2.4 * k, 0, { rim: 0.5 }); H.wheel(c, bx + 10 * k, gy + 19 * k, 2.4 * k, 0, { rim: 0.5 });
        for (let i = 0; i < 4; i++) H.person(c, cx - 60 * k + i * 9 * k + Math.sin(t * 0.5 + i) * 3 * k, gy + 24 * k, 7 * k, t, { pose: 'walk', shirt: ['#c03a3a', '#3a6ac0', '#3a9a5a', '#e0a030'][i], seed: i, shadow: false });
      } },
    { y: 2016, n: 'Avionul solar', lab: 'Solar Impulse 2', zoom: 1.1, thumbY: 0.45, kmh: 70,
      t: 'Solar Impulse 2 a zburat în jurul lumii doar cu energie de la Soare, fără pic de combustibil. Pe aripile lui, mai late decât ale unui avion mare de pasageri, sunt peste 17.000 de celule solare. Ziua își încărca bateriile, iar noaptea zbura cu energia din ele. Viitorul aviației: avioane electrice, care poluează mult mai puțin.',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 10, top: '#3a4a8a', bot: '#f8b880', sun: [cx - 120 * k, gy - 20 * k], ground: false, ca: 0.6 });
        sea(c, W, Hh, gy - 6 * k, k, t, 10, '#c88a6a', '#4a3a5a');
        const oy = gy - 50 * k + Math.sin(t * 0.8) * 3 * k;
        at(c, cx, oy, k, (c) => {
          c.rotate(Math.sin(t * 0.8) * 0.015);
          /* aripa lungă cu celule solare (văzută puțin de sus) */
          c.beginPath(); c.moveTo(-150, -10); c.lineTo(140, -10); c.lineTo(150, 0); c.lineTo(-140, 0); c.closePath(); const g = c.createLinearGradient(0, -10, 0, 0); g.addColorStop(0, '#2a3a7a'); g.addColorStop(1, '#141c44'); c.fillStyle = g; c.fill(); c.strokeStyle = '#e8eaf0'; c.lineWidth = 1; c.stroke();
          c.strokeStyle = 'rgba(140,170,255,0.35)'; c.lineWidth = 0.4; c.beginPath(); for (let x = -146; x < 146; x += 5) { c.moveTo(x, -10); c.lineTo(x + 10, 0); } c.moveTo(-145, -5); c.lineTo(145, -5); c.stroke();
          c.save(); c.globalCompositeOperation = 'lighter'; const sh = ((t * 0.3) % 1) * 300 - 150; const sg = c.createLinearGradient(sh - 20, 0, sh + 20, 0); sg.addColorStop(0, 'rgba(255,220,160,0)'); sg.addColorStop(0.5, 'rgba(255,220,160,0.35)'); sg.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = sg; c.fillRect(-150, -10, 300, 10); c.restore();
          for (const x of [-90, -34, 34, 90]) { c.beginPath(); Art.roundRectPath(c, x - 8, 0, 16, 5, 2.5); H.fill(c, '#e8eaf0', 0, 5, '#6a6e78', 0.6); H.prop(c, x + 9, 2.5, 7, t + x, 30, '#3a3a40'); }
          c.beginPath(); c.moveTo(20, 0); c.quadraticCurveTo(22, 8, 10, 9); c.lineTo(-6, 9); c.quadraticCurveTo(-12, 4, -8, 0); c.closePath(); H.fill(c, '#f2f4f8', 0, 9, '#6a6e78', 0.7);
          c.fillStyle = '#2a3a5a'; c.beginPath(); c.ellipse(12, 3, 4, 2.4, 0, 0, 7); c.fill();
          c.strokeStyle = '#e8eaf0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, 4); c.lineTo(-80, 2); c.stroke();
          c.beginPath(); c.moveTo(-74, 2); c.lineTo(-84, -14); c.lineTo(-90, -13); c.lineTo(-86, 3); c.closePath(); H.fill(c, '#f2f4f8', -14, 3, '#6a6e78', 0.7);
        });
      } }
  ];

  Evo.module({ id: 'planeevo', cam: 1.32, title: 'Evoluția avioanelor', sub: 'De la balonul cu aer cald la avionul solar',
    intro: 'Cum au ajuns oamenii să zboare? Apasă <b>Următor ›</b> sau <b>Derulează</b>: de la balonul fraților Montgolfier, la românii <b>Traian Vuia</b>, <b>Aurel Vlaicu</b> și <b>Henri Coandă</b>, până la avioanele uriașe și cele solare. Bara de jos compară vitezele.',
    hold: 8, thumb: 5, items });
})();
