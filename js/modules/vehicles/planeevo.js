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
        const INK = '#2f2140', GL = gy + 50 * k, R2 = (x, y, w, h, col, lw) => { c.beginPath(); c.rect(x, y, w, h); c.fillStyle = col; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } };
        /* turnurile Catedralei Notre-Dame, în depărtare */
        { const nx = cx + 128 * k, s = 0.9 * k; for (const d of [-1, 1]) { R2(nx + d * 20 * s - 12 * s, gy - 44 * s, 24 * s, 90 * s, '#e9cfa0', 1.8 * k); c.fillStyle = INK; for (const q of [-5, 4]) { c.beginPath(); c.moveTo(nx + d * 20 * s + q * s - 2.5 * s, gy - 12 * s); c.lineTo(nx + d * 20 * s + q * s - 2.5 * s, gy - 30 * s); c.arc(nx + d * 20 * s + q * s, gy - 30 * s, 2.5 * s, Math.PI, 0); c.lineTo(nx + d * 20 * s + q * s + 2.5 * s, gy - 12 * s); c.fill(); } } R2(nx - 9 * s, gy - 12 * s, 18 * s, 60 * s, '#e9cfa0', 1.8 * k); c.beginPath(); c.arc(nx, gy + 2 * s, 7 * s, 0, 7); c.fillStyle = '#3f9a94'; c.fill(); c.strokeStyle = INK; c.stroke(); c.beginPath(); for (let q = 0; q < 8; q++) { c.moveTo(nx, gy + 2 * s); c.lineTo(nx + Math.cos(q * 0.785) * 7 * s, gy + 2 * s + Math.sin(q * 0.785) * 7 * s); } c.lineWidth = 0.9 * k; c.stroke(); }
        /* casele: fațade colorate, mansarde albastre, hornuri, obloane și balcoane cu flori */
        const FC = ['#f6e2b4', '#f4b8a0', '#fff3d6', '#f2cf8e', '#e9c7d0'], RC = ['#5f7fb0', '#4a6a9c', '#7a8fc0'], SC = ['#3f9a94', '#e8553c', '#2f6fd6'];
        let px = -6 * k; for (let i = 0; px < W + 10 * k; i++) {
          const w = (30 + (i * 17) % 15) * k, h = (40 + (i * 37) % 26) * k, y = GL - h, rh = (13 + (i * 7) % 6) * k, x = px; px += w;
          R2(x + w * 0.66, y - rh - 8 * k, 6 * k, 14 * k, '#d8705a', 1.5 * k);
          c.beginPath(); c.moveTo(x - 1.5 * k, y); c.lineTo(x + 4 * k, y - rh); c.lineTo(x + w - 4 * k, y - rh); c.lineTo(x + w + 1.5 * k, y); c.closePath(); c.fillStyle = RC[i % 3]; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.7 * k; c.lineJoin = 'round'; c.stroke();
          c.beginPath(); c.arc(x + w * 0.38, y - rh * 0.42, 3.6 * k, 0, 7); c.fillStyle = '#ffdc8a'; c.fill(); c.lineWidth = 1.3 * k; c.stroke();
          R2(x, y, w, h + 30 * k, FC[i % 5], 1.7 * k); window.Art.grainFill(c, x, y, x + w * 0.5, GL, { dark: 0.24, light: 0.2 });
          const nw = w > 38 * k ? 3 : 2; for (let r = 0; r < 3; r++) for (let j = 0; j < nw; j++) { const wx = x + w * (j + 0.5) / nw, wy = y + (6 + r * 17) * k; if (wy > Hh) break; R2(wx - 5.4 * k, wy, 10.8 * k, 9 * k, SC[i % 3], 0); R2(wx - 2.9 * k, wy, 5.8 * k, 9 * k, (i + j * 2 + r) % 4 ? '#3a4a7a' : '#ffdc8a', 1 * k); if (r === 1) { c.fillStyle = '#5fa64a'; c.fillRect(wx - 5 * k, wy + 9 * k, 10 * k, 2.2 * k); c.fillStyle = j % 2 ? '#f48aa8' : '#e8553c'; for (const q of [-3.4, 0, 3.4]) { c.beginPath(); c.arc(wx + q * k, wy + 9 * k, 1.3 * k, 0, 7); c.fill(); } } }
        }
        const bob = Math.sin(t * 0.5) * 5 * k, dx = Math.sin(t * 0.13) * 30 * k;
        at(c, cx + dx, gy - 22 * k + bob, k * 0.95, (c) => { window.Planes.balloon(c, t); });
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
        at(c, ox, oy, k, (c) => { c.rotate(-0.04 + Math.sin(t * 0.6) * 0.03); window.Planes.lilienthal(c, t); });
        H.person(c, ox, oy + 30 * k, 30 * k, t, { anchor: 'hip', pose: 'stand', reachL: [ox - 8 * k, oy + 2 * k], reachR: [ox + 8 * k, oy + 2 * k], legL: 0.25 + Math.sin(t * 0.6) * 0.15, legR: -0.1, kneeL: 0.3, kneeR: 0.2, shirt: '#e8e2d4', pants: '#4a4036', hairStyle: 'short', beard: 0.5 });
      } },
    { y: 1903, n: 'Frații Wright', lab: 'Flyer, primul avion cu motor', zoom: 1.1, thumbY: 0.45, kmh: 48,
      t: 'Pe 17 decembrie 1903, în SUA, Orville și Wilbur Wright au zburat primii cu un avion cu motor pe care îl puteau și conduce. Primul zbor a durat 12 secunde și a avut 37 de metri, cam cât un bloc de zece etaje culcat. Avionul pornea de pe o șină de lemn, ajutat de vântul puternic din față.',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 14, hill: '#e8d8b0', hill2: '#dccaa0', g1: '#e8d4a0', g2: '#c8b080' });
        c.fillStyle = '#5a8ac0'; c.fillRect(0, gy - 8 * k, W, 4 * k);
        const oy = gy - 42 * k + Math.sin(t * 1.6) * 3 * k;
        H.shadow(c, cx, gy + 22 * k, 60 * k, 4 * k, 0.15);
        at(c, cx, oy, k, (c) => { c.rotate(Math.sin(t * 1.6) * 0.025); window.Planes.wright(c, t); });
        H.person(c, cx - 150 * k + Math.sin(t * 0.6) * 20 * k, gy + 26 * k, 28 * k, t, { pose: 'walk', shirt: '#3a3a40', pants: '#2a2a30', hairStyle: 'short', seed: 2 });
      } },
    { y: 1906, n: 'Traian Vuia', lab: 'Vuia I', ro: true, zoom: 1.1, thumbY: 0.55,
      t: 'Traian Vuia, născut în Banat, a construit avionul „Vuia I”. Pe 18 martie 1906, lângă Paris, a decolat doar cu puterea motorului și pe roțile lui: fără șină, fără catapultă și fără vânt care să-l ajute, la fel ca avioanele de azi! A zburat cam 12 metri, la un metru deasupra solului. Avionul lui avea roți cu cauciucuri umflate, ca o bicicletă, idee folosită apoi de toate avioanele.',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 10, ground: true });
        const hop = Math.max(0, Math.sin(t * 0.7)) * 16 * k, base = gy + 22 * k - hop;
        H.shadow(c, cx, gy + 23 * k, 70 * k * (1 - hop / (60 * k)), 4 * k, 0.2);
        at(c, cx, base, k, (c) => { window.Planes.vuia(c, t); });
        H.person(c, cx + 150 * k, gy + 26 * k, 26 * k, t, { pose: 'wave', shirt: '#6a4a3a', pants: '#2a2a2a', hairStyle: 'short', seed: 3 });
        H.person(c, cx + 172 * k, gy + 27 * k, 24 * k, t, { shirt: '#8a3a4a', skirt: true, hairStyle: 'bun', seed: 5 });
      } },
    { y: 1910, n: 'Aurel Vlaicu', lab: 'Vlaicu I, la București', ro: true, zoom: 1.1, thumbY: 0.5,
      t: 'Aurel Vlaicu, din Transilvania, și-a desenat și construit singur avioanele. Pe 17 iunie 1910 a zburat la București, pe câmpul de la Cotroceni, cu „Vlaicu I”, avion făcut în țară. În 1912, la un mare concurs de aviație de la Viena, a câștigat mai multe premii, întrecându-i pe piloți renumiți. A murit în 1913, când încerca să treacă munții Carpați cu avionul.',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 18 });
        const oy = gy - 46 * k + Math.sin(t * 1.3) * 4 * k;
        at(c, cx, oy, k, (c) => { c.rotate(Math.sin(t * 1.3) * 0.02); window.Planes.vlaicu(c, t); });
        /* mulțimea de pe câmp */
        for (let i = 0; i < 8; i++) { const x = (((i * 47 * k - t * 18 * k) % (W + 60 * k)) + W + 60 * k) % (W + 60 * k) - 30 * k; H.person(c, x, gy + (24 + (i % 3) * 3) * k, (i % 3 === 2 ? 17 : 25) * k, t, { age: i % 3 === 2 ? 'child' : undefined, pose: 'wave', shirt: ['#e8553c', '#2f6fd6', '#f2b632', '#3f9a94'][i % 4], pants: '#3d4f78', hairStyle: i % 2 ? 'bun' : 'short', skirt: i % 2 === 1, seed: i + 1, shadow: false }); }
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
        at(c, cx, gy + 14 * k, k, (c) => { window.Planes.coanda(c, t); });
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
        at(c, cx, oy, k, (c) => { c.rotate(Math.sin(t * 1.2) * 0.02); window.Planes.lindbergh(c, t); });
      } },
    { y: 1936, n: 'Avionul de pasageri', lab: 'Douglas DC-3', zoom: 0.95, thumbY: 0.5, kmh: 370,
      t: 'Douglas DC-3 a fost unul dintre primele avioane de pasageri sigure și confortabile. Avea două motoare cu elice și lua cam 21 până la 32 de oameni. Datorită lui, oamenii au început să călătorească des cu avionul, nu doar piloții curajoși. Câteva DC-3 zboară și azi, după aproape 90 de ani!',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 26, top: '#3a86de', bot: '#cfe6fa' });
        const oy = gy - 52 * k + Math.sin(t * 1.1) * 3 * k;
        at(c, cx, oy, k, (c) => { c.rotate(Math.sin(t * 1.1) * 0.015); window.Planes.dc3(c, t); });
      } },
    { y: 1939, n: 'Primul avion cu turboreactor', lab: 'Heinkel He 178', zoom: 1.2, thumbY: 0.5, kmh: 600,
      t: 'Pe 27 august 1939, în Germania, a zburat Heinkel He 178, primul avion cu motor turboreactor: aerul intră prin bot, e comprimat, se amestecă cu combustibil și arde, iar gazele fierbinți ies prin spate și împing avionul înainte. Așa funcționează aproape toate avioanele mari de azi (vezi modulul „Motoarele avionului”).',
      draw(c, W, Hh, k, t, gy, cx) {
        flyBg(c, W, Hh, k, t, gy, { sp: 46, hill: '#9ab080', hill2: '#7aa060' });
        const oy = gy - 50 * k + Math.sin(t * 1.4) * 3 * k;
        at(c, cx, oy, k, (c) => { c.rotate(Math.sin(t * 1.4) * 0.015); window.Planes.heinkel(c, t); });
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
        at(c, cx, oy, k, (c) => { window.Planes.x1(c, t); });
      } },
    { y: 1969, n: 'Avionul „Jumbo”', lab: 'Boeing 747', zoom: 0.8, thumbY: 0.5, kmh: 900,
      t: 'Boeing 747, poreclit „Jumbo Jet”, a fost primul avion de pasageri cu două culoare între scaune. Cu „cocoașa” lui (un al doilea etaj, în față) și cu 4 motoare cu reacție, putea duce peste 400 de oameni. A făcut zborurile lungi mai ieftine, așa că mult mai mulți oameni au putut vizita lumea.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#2a6ed0', '#b8dcf8');
        /* deasupra norilor: o mare de nori care curge */
        for (let i = 0; i < 14; i++) { const span = W + 120 * k, x = (((i * 61 * k - t * 40 * k) % span) + span) % span - 60 * k; Art.cloud(c, x, gy + 10 * k + (i % 3) * 6 * k, (20 + (i % 4) * 4) * k, 0.95); }
        const oy = gy - 50 * k + Math.sin(t * 0.9) * 3 * k;
        at(c, cx, oy, k * 0.9, (c) => { c.rotate(Math.sin(t * 0.9) * 0.012); window.Planes.jumbo(c, t); });
      } },
    { y: 1976, n: 'Concorde, avionul supersonic', lab: 'Concorde', zoom: 0.85, thumbY: 0.5, kmh: 2180,
      t: 'Concorde a fost un avion de pasageri supersonic: zbura de două ori mai repede decât sunetul, foarte sus, unde cerul e aproape negru. De la Londra la New York ajungea în aproximativ 3 ore și jumătate, cam jumătate din timpul unui avion obișnuit. Botul lui se apleca la decolare și la aterizare, ca pilotul să vadă pista. A zburat până în 2003.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#0a1440', '#6aa0e0'); curve(c, W, Hh, gy + 10 * k, k, '#3a6aa0'); stars(c, W, gy * 0.4, 20, 9);
        const oy = gy - 56 * k + Math.sin(t * 1.2) * 2 * k;
        H.speedLines(c, cx - 110 * k, oy, 60 * k, k, t, 5, 'rgba(255,255,255,0.3)');
        at(c, cx, oy, k * 0.9, (c) => { c.rotate(Math.sin(t * 1.2) * 0.01); window.Planes.concorde(c, t); });
      } },
    { y: 2005, n: 'Cel mai mare avion de pasageri', lab: 'Airbus A380', zoom: 0.85, thumbY: 0.62, kmh: 900,
      t: 'Airbus A380 este cel mai mare avion de pasageri: are două etaje pe toată lungimea și poate lua până la 853 de oameni. Aripile lui au aproape 80 de metri de la un capăt la altul, mai mult decât lățimea unui teren de fotbal. Uită-te cât de mici par oamenii și autobuzul de lângă el!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#5a9ae0', '#e0eef8'); H.clouds(c, W, k, t, 4, 10 * k, gy - 90 * k, 5);
        c.fillStyle = '#9aa8b8'; c.fillRect(0, gy - 30 * k, W, 30 * k); c.fillStyle = 'rgba(120,170,220,0.7)'; for (let x = 0; x < W; x += 14 * k) c.fillRect(x, gy - 26 * k, 10 * k, 16 * k);
        c.fillStyle = '#6a7484'; c.fillRect(0, gy - 32 * k, W, 3 * k);
        H.ground(c, W, Hh, gy, '#8a9098', '#6a7078'); c.fillStyle = '#f2d24a'; c.fillRect(0, gy + 24 * k, W, 1.5 * k);
        at(c, cx, gy + 18 * k, k * 0.82, (c) => { window.Planes.a380(c, t); });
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
        at(c, cx, oy, k, (c) => { c.rotate(Math.sin(t * 0.8) * 0.015); window.Planes.solar(c, t); });
      } }
  ];

  Evo.module({ id: 'planeevo', cam: 1.32, title: 'Evoluția avioanelor', sub: 'De la balonul cu aer cald la avionul solar',
    intro: 'Cum au ajuns oamenii să zboare? Apasă <b>Următor ›</b> sau <b>Derulează</b>: de la balonul fraților Montgolfier, la românii <b>Traian Vuia</b>, <b>Aurel Vlaicu</b> și <b>Henri Coandă</b>, până la avioanele uriașe și cele solare. Bara de jos compară vitezele.',
    hold: 8, thumb: 5, items });
})();
