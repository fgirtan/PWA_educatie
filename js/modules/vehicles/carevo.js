/* Evoluția mașinilor — de la carul cu abur al lui Cugnot la mașina care se conduce singură (cu Dacia 1300). Fără sunet. */
(function () {
  const H = Evo.H, S = (c, a) => Art.shade(c, a);
  function at(c, x, y, k, fn) { c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round'; fn(c); c.restore(); }
  /* clădiri care trec prin spate (efect de mers) */
  function city(c, W, gy, k, t, sp, pal, seed) { const span = W + 140 * k; for (let i = 0; i < 12; i++) { const w = (30 + ((i * 37 + seed) % 26)) * k, h = (40 + ((i * 53 + seed) % 50)) * k, x = (((i * 64 * k - t * sp * k * 0.35) % span) + span) % span - 70 * k, col = pal[i % pal.length]; c.beginPath(); c.rect(x, gy - h, w, h + 2); H.fill(c, col, gy - h, gy, 'rgba(40,40,50,0.35)', 1); c.fillStyle = 'rgba(60,80,110,0.5)'; for (let r = 0; r < h / (12 * k) - 1; r++) for (let q = 0; q < w / (10 * k) - 1; q++) c.fillRect(x + 4 * k + q * 10 * k, gy - h + 5 * k + r * 12 * k, 5 * k, 6 * k); } }
  function trees(c, W, gy, k, t, sp, col) { const span = W + 80 * k; for (let i = 0; i < 9; i++) { const x = (((i * 71 * k - t * sp * k * 0.5) % span) + span) % span - 40 * k, h = (26 + (i * 13) % 16) * k; c.fillStyle = '#5a4030'; c.fillRect(x - 1.5 * k, gy - h * 0.4, 3 * k, h * 0.4); c.fillStyle = col; c.beginPath(); c.arc(x, gy - h * 0.6, h * 0.32, 0, 7); c.arc(x - h * 0.2, gy - h * 0.45, h * 0.24, 0, 7); c.arc(x + h * 0.2, gy - h * 0.45, h * 0.24, 0, 7); c.fill(); } }
  function pines(c, W, gy, k, t, sp, col) { const span = W + 80 * k; for (let i = 0; i < 12; i++) { const x = (((i * 47 * k - t * sp * k * 0.5) % span) + span) % span - 40 * k, h = (24 + (i * 17) % 18) * k; c.fillStyle = col; for (let j = 0; j < 3; j++) { const yy = gy - h * (0.15 + j * 0.27), ww = h * (0.24 - j * 0.05); c.beginPath(); c.moveTo(x - ww, yy); c.lineTo(x, yy - h * 0.42); c.lineTo(x + ww, yy); c.fill(); } } }
  /* geam, cu oamenii din mașină în spatele lui: who = [[x, y, r, {opțiuni}], …] */
  function glass(c, col, who, t) { const g = c.createLinearGradient(0, -60, 0, -20); g.addColorStop(0, col || '#9ac8e8'); g.addColorStop(1, S(col || '#9ac8e8', -0.35)); c.fillStyle = g; c.fill(); const edge = () => { c.strokeStyle = 'rgba(30,40,60,0.75)'; c.lineWidth = 1.4; c.stroke(); };
    if (!who) return edge();
    c.save(); c.clip(); for (const [x, y, r, o] of who) { c.fillStyle = o.shirt || '#e8a23a'; c.beginPath(); c.ellipse(x, y + r * 2, r * 1.3, r * 1.1, 0, 0, 7); c.fill(); window.People.head(c, x, y, r, t, Object.assign({ age: 'child', mouth: 'smile' }, o)); } c.restore(); edge(); }
  function puff(c, x, y, k, t, col) { for (let i = 0; i < 6; i++) { const u = ((t * 0.5 + i / 6) % 1), r = (4 + u * 10) * k; c.fillStyle = Art.rgba(col || '#f0f0f0', 0.55 * (1 - u)); c.beginPath(); c.arc(x - u * 40 * k, y - u * 34 * k, r, 0, 7); c.fill(); } }
  const sitter = (c, x, y, h, t, o) => H.person(c, x, y, h, t, Object.assign({ pose: 'sit', anchor: 'seat', turn: 0.9, shadow: false }, o));

  const items = [
    { y: 1769, n: 'Carul cu abur al lui Cugnot', lab: 'Fardier-ul lui Cugnot', kmh: 4, zoom: 1, thumbY: 0.6,
      t: 'Inginerul francez Nicolas Cugnot a construit primul vehicul care mergea singur: un car mare, cu trei roți, împins de un motor cu abur. Cazanul uriaș din față fierbea apa, iar aburul împingea pistoanele. Mergea mai încet decât un om pe jos și trebuia oprit des, ca să facă din nou abur. Se spune că a intrat într-un zid: primul accident de mașină!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#8ab4dc', '#efe2c8'); city(c, W, gy - 2 * k, k, t, 4, ['#d8c4a0', '#c8b088', '#e0d0b0'], 3);
        H.ground(c, W, Hh, gy - 2 * k, '#8a8478', '#6a6458'); c.fillStyle = 'rgba(50,45,40,0.35)'; const off = (t * 4 * k) % (12 * k); for (let r = 0; r < 4; r++) for (let x = -off - (r % 2) * 6 * k; x < W; x += 12 * k) { c.beginPath(); Art.roundRectPath(c, x, gy + r * 6 * k, 10 * k, 4.5 * k, 2 * k); c.fill(); }
        puff(c, cx + 64 * k, gy - 74 * k, k, t);
        at(c, cx, gy + 24 * k, k, (c) => {
          const rot = t * 0.4;
          c.beginPath(); Art.roundRectPath(c, -78, -40, 128, 7, 2); H.fill(c, '#7a5a34', -40, -33);
          c.beginPath(); c.moveTo(-74, -40); c.lineTo(-70, -66); c.lineTo(-30, -66); c.lineTo(-26, -40); c.closePath(); H.fill(c, '#8a6a40', -66, -40);
          sitter(c, -8, -40, 34, t, { shirt: '#3a4a7a', pants: '#e8e0c8', hairStyle: 'pony', reachL: [22, -52], reachR: [24, -50], seed: 1 });
          c.strokeStyle = '#4a3a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, -50); c.lineTo(36, -40); c.stroke();
          /* cazanul de cupru și cele două pistoane */
          c.beginPath(); c.rect(36, -78, 7, 40); c.rect(46, -78, 7, 40); H.fill(c, '#c89a3a', -78, -38, '#6a4a10', 0.8);
          c.beginPath(); c.arc(70, -56, 22, 0, 7); const g = c.createRadialGradient(62, -64, 2, 70, -56, 24); g.addColorStop(0, '#f0a868'); g.addColorStop(0.6, '#b8642a'); g.addColorStop(1, '#6a3410'); c.fillStyle = g; c.fill(); c.strokeStyle = '#4a2408'; c.lineWidth = 1; c.stroke();
          c.fillStyle = '#5a2a08'; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; c.beginPath(); c.arc(70 + Math.cos(a) * 17, -56 + Math.sin(a) * 17, 1, 0, 7); c.fill(); }
          c.beginPath(); c.rect(56, -36, 28, 10); H.fill(c, '#3a3a3a', -36, -26); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,140,40,' + (0.5 + Math.sin(t * 9) * 0.2) + ')'; c.fillRect(60, -33, 20, 4); c.restore();
          c.fillStyle = '#5a5a5a'; c.fillRect(66, -84, 6, 8);
          H.wheel(c, -52, -22, 22, rot, { spokes: 12, rim: 0.86, tire: '#5a3a1a', col: '#a07a48', spokeW: 0.07 });
          H.wheel(c, 60, -18, 18, rot * 1.2, { spokes: 10, rim: 0.84, tire: '#5a3a1a', col: '#a07a48', spokeW: 0.08 });
        });
      } },
    { y: 1886, n: 'Primul automobil cu benzină', lab: 'Benz Patent-Motorwagen', kmh: 16, zoom: 1.1, thumbY: 0.6,
      t: 'Karl Benz a inventat primul automobil cu motor pe benzină. Avea trei roți subțiri, ca de bicicletă, o banchetă pentru două persoane și se conducea cu o manetă. În 1888, soția lui, Bertha Benz, a mers cu el peste 100 de kilometri, ca să arate tuturor că mașina chiar funcționează. Benzina o cumpăra de la farmacie!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#6aa6e4', '#e4f0f8'); H.clouds(c, W, k, t, 4, 10 * k, gy - 70 * k, 5);
        H.hills(c, W, gy - 14 * k, 12 * k, '#9ab880', 2, t * 8 * k * 0.3); trees(c, W, gy - 2 * k, k, t, 8, '#5a8a48');
        H.ground(c, W, Hh, gy - 2 * k, '#c8b08a', '#a08a68'); H.tufts(c, W, Hh, gy + 18 * k, k, t, 8, 'rgba(90,110,60,0.6)', 14);
        at(c, cx, gy + 22 * k, k, (c) => {
          const rot = t * 8 / 22;
          H.wheel(c, -40, -24, 24, rot, { spokes: 16, rim: 0.9, tire: '#2a2a2a', col: '#d8d0c0', spokeW: 0.03 });
          /* cadrul de țeavă, curbat */
          c.strokeStyle = '#2a2a30'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-40, -24); c.quadraticCurveTo(-10, -30, 20, -30); c.quadraticCurveTo(40, -30, 46, -14); c.stroke();
          /* motorul orizontal și volantul mare (orizontal) */
          c.beginPath(); c.rect(-62, -44, 26, 14); H.fill(c, '#5a5a62', -44, -30); c.beginPath(); c.ellipse(-52, -48, 18, 4, 0, 0, 7); H.fill(c, '#7a7a82', -52, -44, '#2a2a30', 0.8);
          c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 0.8; const a = t * 4; c.beginPath(); c.moveTo(-52 + Math.cos(a) * 16, -48 + Math.sin(a) * 3.4); c.lineTo(-52 - Math.cos(a) * 16, -48 - Math.sin(a) * 3.4); c.stroke();
          /* bancheta de piele */
          c.beginPath(); Art.roundRectPath(c, -30, -46, 40, 12, 4); H.fill(c, '#3a2a24', -46, -34); c.beginPath(); Art.roundRectPath(c, -32, -66, 10, 26, 4); H.fill(c, '#3a2a24', -66, -40);
          sitter(c, -14, -46, 36, t, { shirt: '#5a3a5a', skirt: true, hairStyle: 'bun', reachL: [16, -58], reachR: [18, -57], seed: 2 });
          c.strokeStyle = '#2a2a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(18, -58); c.lineTo(36, -26); c.stroke(); c.beginPath(); c.moveTo(12, -60); c.lineTo(22, -58); c.stroke();
          H.wheel(c, 46, -15, 15, rot * 1.6, { spokes: 12, rim: 0.88, tire: '#2a2a2a', col: '#d8d0c0', spokeW: 0.04 });
          H.wheel(c, -46, -24, 24, rot, { spokes: 16, rim: 0.9, tire: '#2a2a2a', col: '#d8d0c0', spokeW: 0.03 });
        });
      } },
    { y: 1899, n: 'Mașina electrică de 100 km/h', lab: 'La Jamais Contente', kmh: 105, zoom: 1.1, thumbY: 0.62,
      t: 'Știai că mașinile electrice sunt foarte vechi? În 1899, mașina electrică „La Jamais Contente” (adică „Niciodată mulțumită”), în formă de torpilă, a fost prima mașină din lume care a mers mai repede de 100 km/h. Pe atunci, mașinile electrice erau mai liniștite și mai curate decât cele cu benzină, dar bateriile lor erau grele și țineau puțin.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#7ab0e4', '#ecf2f8'); H.clouds(c, W, k, t, 20, 10 * k, gy - 70 * k, 5);
        trees(c, W, gy - 4 * k, k, t, 60, '#6a9a58'); H.ground(c, W, Hh, gy - 4 * k, '#cbb898', '#a8947a');
        c.strokeStyle = 'rgba(120,100,70,0.5)'; c.lineWidth = 1; const off = (t * 60 * k) % (20 * k); c.beginPath(); for (let x = -off; x < W; x += 20 * k) { c.moveTo(x, gy + 12 * k); c.lineTo(x + 8 * k, gy + 12 * k); } c.stroke();
        H.speedLines(c, cx - 80 * k, gy - 20 * k, 60 * k, k, t, 6, 'rgba(255,255,255,0.7)');
        at(c, cx, gy + 22 * k, k, (c) => {
          const rot = t * 60 / 16;
          H.wheel(c, -40, -16, 16, rot, { spokes: 12, rim: 0.82, tire: '#2a2a2a', col: '#a07a48', spokeW: 0.07 });
          H.wheel(c, 40, -16, 16, rot, { spokes: 12, rim: 0.82, tire: '#2a2a2a', col: '#a07a48', spokeW: 0.07 });
          sitter(c, -14, -48, 34, t, { shirt: '#2a2a34', hairStyle: 'short', beard: 1, hair: '#b8522a', reachL: [6, -56], reachR: [8, -55], seed: 3 });
          /* corpul în formă de torpilă */
          c.beginPath(); c.moveTo(78, -34); c.bezierCurveTo(70, -50, 20, -54, -20, -50); c.bezierCurveTo(-60, -48, -78, -42, -84, -34); c.bezierCurveTo(-78, -26, -50, -22, -20, -22); c.bezierCurveTo(30, -22, 70, -24, 78, -34); c.closePath(); H.fill(c, '#a8b0bc', -54, -22, '#4a5260', 1.2);
          c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(10, -46, 60, 3, -0.02, 0, 7); c.fill(); c.restore();
          c.strokeStyle = 'rgba(60,70,80,0.5)'; c.lineWidth = 0.6; c.beginPath(); for (const x of [-50, -20, 20, 50]) { c.moveTo(x, -48); c.lineTo(x, -24); } c.stroke();
          c.beginPath(); c.ellipse(-12, -50, 16, 4, 0, 0, 7); c.fillStyle = '#3a3a40'; c.fill();
          c.strokeStyle = '#2a2a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(8, -55); c.lineTo(14, -48); c.stroke();
        });
      } },
    { y: 1908, n: 'Mașina pentru toată lumea', lab: 'Ford Model T', kmh: 70, zoom: 1, thumbY: 0.62,
      t: 'Henry Ford a vrut o mașină pe care s-o poată cumpăra oricine. Din 1913 a făcut-o pe o bandă de asamblare: mașina se mișca prin fabrică, iar fiecare muncitor punea mereu aceeași piesă. Așa se termina o mașină în doar o oră și jumătate, nu în 12 ore. S-au construit peste 15 milioane de „Ford T”, aproape toate negre!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#6aa6e4', '#e4f0f8'); H.clouds(c, W, k, t, 10, 10 * k, gy - 70 * k, 5);
        H.hills(c, W, gy - 14 * k, 12 * k, '#a8c090', 3, t * 24 * k * 0.3);
        const span = W + 60 * k; for (let i = 0; i < 6; i++) { const x = (((i * 90 * k - t * 24 * k * 0.6) % span) + span) % span - 30 * k; c.fillStyle = '#6a4a30'; c.fillRect(x, gy - 60 * k, 2.4 * k, 60 * k); c.fillRect(x - 8 * k, gy - 56 * k, 18 * k, 2 * k); }
        c.strokeStyle = 'rgba(40,30,20,0.5)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, gy - 52 * k); c.lineTo(W, gy - 52 * k); c.stroke();
        H.ground(c, W, Hh, gy - 2 * k, '#b8a080', '#98805e'); H.road(c, W, gy + 2 * k, k, t, 24, '#8a7458', 'rgba(255,255,255,0)', '#98805e');
        at(c, cx, gy + 22 * k, k, (c) => {
          const rot = t * 24 / 15;
          /* aripile negre peste roți și scara laterală */
          c.beginPath(); c.moveTo(-70, -22); c.quadraticCurveTo(-66, -40, -44, -40); c.quadraticCurveTo(-28, -40, -24, -26); c.lineTo(28, -26); c.quadraticCurveTo(32, -40, 48, -40); c.quadraticCurveTo(66, -40, 72, -22); c.lineTo(66, -22); c.quadraticCurveTo(60, -34, 48, -34); c.quadraticCurveTo(38, -34, 34, -22); c.closePath(); H.fill(c, '#26262c', -40, -22, '#0a0a0e');
          /* caroseria */
          c.beginPath(); c.moveTo(-66, -30); c.lineTo(-66, -54); c.lineTo(-24, -54); c.lineTo(-20, -40); c.lineTo(30, -40); c.lineTo(30, -46); c.lineTo(58, -44); c.lineTo(62, -30); c.closePath(); H.fill(c, '#2a2a32', -54, -30, '#0a0a10');
          c.beginPath(); c.rect(58, -50, 6, 22); H.fill(c, '#c8a040', -50, -28, '#6a5010', 0.8);
          c.fillStyle = '#d8d8c8'; c.beginPath(); c.arc(64, -46, 3, 0, 7); c.fill();
          /* acoperișul de pânză pe stâlpi și parbrizul vertical */
          c.strokeStyle = '#1a1a1e'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-60, -54); c.lineTo(-60, -84); c.moveTo(-22, -54); c.lineTo(-22, -84); c.moveTo(24, -40); c.lineTo(24, -82); c.stroke();
          c.beginPath(); c.moveTo(-66, -86); c.quadraticCurveTo(-20, -92, 28, -84); c.lineTo(28, -80); c.lineTo(-66, -82); c.closePath(); H.fill(c, '#2a2a30', -90, -80, '#0a0a0e');
          c.beginPath(); c.rect(24, -78, 3, 34); c.fillStyle = 'rgba(180,210,230,0.5)'; c.fill();
          sitter(c, 4, -40, 34, t, { shirt: '#5a4a3a', hairStyle: 'short', reachL: [16, -54], reachR: [18, -53], seed: 4 });
          c.strokeStyle = '#1a1a1e'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(18, -54); c.lineTo(26, -42); c.stroke(); c.beginPath(); c.ellipse(17, -55, 4, 1.4, -0.4, 0, 7); c.stroke();
          sitter(c, -42, -54, 32, t, { shirt: '#8a3a4a', hairStyle: 'bun', seed: 7 });
          H.wheel(c, -46, -16, 16, rot, { spokes: 12, rim: 0.84, tire: '#1a1a1e', col: '#b89060', spokeW: 0.07 });
          H.wheel(c, 50, -16, 16, rot, { spokes: 12, rim: 0.84, tire: '#1a1a1e', col: '#b89060', spokeW: 0.07 });
        });
      } },
    { y: 1938, n: '„Broscuța”', lab: 'Volkswagen Beetle', kmh: 100, zoom: 1, thumbY: 0.6,
      t: 'O mașină mică, rotunjoară și ieftină, cu motorul în spate. În multe țări lumea i-a spus „Broscuța” (în engleză i se spune „Beetle”, adică „gândac”). A fost fabricată până în 2003 și s-au făcut peste 21 de milioane, una dintre cele mai iubite mașini din lume.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#5aa0e4', '#dcecf8'); H.clouds(c, W, k, t, 10, 10 * k, gy - 80 * k, 4);
        city(c, W, gy - 2 * k, k, t, 30, ['#e8c8a0', '#c8a888', '#a8b8c8', '#d8b8b8'], 7);
        c.fillStyle = '#b8b0a4'; c.fillRect(0, gy - 4 * k, W, 4 * k); H.road(c, W, gy + 2 * k, k, t, 30);
        at(c, cx, gy + 22 * k, k, (c) => {
          const rot = t * 30 / 15, col = '#6ab0d8';
          c.beginPath(); c.moveTo(-72, -26); c.bezierCurveTo(-74, -44, -60, -58, -40, -64); c.bezierCurveTo(-20, -82, 20, -80, 36, -58); c.bezierCurveTo(56, -54, 72, -46, 74, -28); c.lineTo(74, -13); c.lineTo(-72, -13); c.closePath(); H.fill(c, col, -82, -13);
          c.beginPath(); c.moveTo(-34, -62); c.bezierCurveTo(-20, -76, 10, -76, 26, -60); c.lineTo(-30, -58); c.closePath(); glass(c, '#bfe0ee', [[-18, -62, 7, { shirt: '#e8553c', hair: '#8a4a22' }], [10, -63, 7.5, { age: 'adult', shirt: '#2f8f98' }]], t);
          c.strokeStyle = S(col, -0.45); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-4, -74); c.lineTo(-4, -58); c.stroke();
          for (const x of [-46, 48]) { c.beginPath(); c.arc(x, -22, 22, Math.PI, 0); c.lineTo(x + 23, -12); c.lineTo(x - 23, -12); c.closePath(); H.fill(c, S(col, -0.1), -46, -10); }
          c.fillStyle = '#e8e8e0'; c.beginPath(); c.ellipse(68, -40, 3, 4.6, 0, 0, 7); c.fill(); c.strokeStyle = '#8a8a8a'; c.lineWidth = 0.8; c.stroke();
          c.fillStyle = '#c8ccd0'; c.fillRect(-74, -27, 6, 3); c.fillRect(70, -27, 6, 3); c.fillRect(-26, -28, 52, 2.4);
          c.strokeStyle = S(col, -0.4); c.lineWidth = 0.8; c.beginPath(); c.moveTo(-28, -56); c.lineTo(-28, -28); c.moveTo(20, -56); c.lineTo(22, -28); c.stroke(); c.fillStyle = '#d8d8d8'; c.fillRect(12, -46, 6, 1.6);
          
          H.wheel(c, -46, -16, 15, rot, { rim: 0.62, col: '#e8e8e8' }); H.wheel(c, 48, -16, 15, rot, { rim: 0.62, col: '#e8e8e8' });
        });
      } },
    { y: 1959, n: 'Centura de siguranță', lab: 'Volvo și centura în trei puncte', kmh: 145, zoom: 1, thumbY: 0.6,
      t: 'Inginerul suedez Nils Bohlin, de la Volvo, a inventat centura de siguranță în trei puncte: o curea care trece peste umăr și peste burtă și te ține pe scaun dacă mașina frânează brusc. Volvo a lăsat orice fabrică de mașini să folosească invenția gratuit, ca să salveze vieți. Până azi, centura a salvat milioane de oameni. Pune-ți mereu centura!',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#6aaae4', '#e4f0f8'); H.clouds(c, W, k, t, 10, 10 * k, gy - 80 * k, 4);
        H.hills(c, W, gy - 14 * k, 12 * k, '#8ab078', 5, t * 28 * k * 0.3); pines(c, W, gy - 2 * k, k, t, 28, '#3a6a48');
        c.fillStyle = '#9a9a8a'; c.fillRect(0, gy - 4 * k, W, 4 * k); H.road(c, W, gy + 2 * k, k, t, 28);
        at(c, cx, gy + 22 * k, k, (c) => {
          const rot = t * 28 / 15, col = '#c8302a';
          c.beginPath(); c.moveTo(-76, -26); c.bezierCurveTo(-78, -40, -72, -46, -54, -48); c.lineTo(-40, -50); c.bezierCurveTo(-30, -72, 14, -74, 26, -52); c.lineTo(60, -48); c.bezierCurveTo(74, -46, 78, -38, 78, -26); c.lineTo(78, -11); c.lineTo(-76, -11); c.closePath(); H.fill(c, col, -74, -11);
          c.beginPath(); c.moveTo(-34, -52); c.bezierCurveTo(-26, -68, 10, -70, 20, -54); c.closePath(); glass(c);
          /* șoferul cu centura pusă */
          c.save(); c.beginPath(); c.moveTo(-34, -52); c.bezierCurveTo(-26, -68, 10, -70, 20, -54); c.closePath(); c.clip();
          H.person(c, 2, -38, 36, t, { pose: 'sit', anchor: 'seat', turn: 0.9, shirt: '#3a5a8a', hairStyle: 'side', seed: 8, shadow: false, reachL: [16, -50], reachR: [18, -49] });
          c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, -62); c.lineTo(10, -40); c.stroke(); c.strokeStyle = '#4a4a4a'; c.lineWidth = 1; c.stroke();
          c.restore();
          c.strokeStyle = S(col, -0.45); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10, -66); c.lineTo(-10, -52); c.stroke();
          for (const x of [-48, 52]) { c.beginPath(); c.arc(x, -15, 17.5, 2.9, 0.24); c.fillStyle = '#2a1a1a'; c.fill(); }
          c.fillStyle = '#d8dce0'; c.fillRect(-78, -27, 8, 3); c.fillRect(72, -27, 8, 3); c.fillRect(-68, -40, 140, 1.6);
          c.fillStyle = '#f4f0d0'; c.beginPath(); c.ellipse(76, -38, 2.4, 4, 0, 0, 7); c.fill();
          H.wheel(c, -48, -16, 15, rot, { rim: 0.62, col: '#e8e8e8' }); H.wheel(c, 52, -16, 15, rot, { rim: 0.62, col: '#e8e8e8' });
        });
        Art.label(c, 'centura în 3 puncte', cx - 40 * k, gy - 90 * k, { size: Math.max(11, 8 * k), tx: cx + 0 * k, ty: gy - 26 * k, bg: 'rgba(10,15,35,0.85)' });
      } },
    { y: 1969, n: 'Dacia 1300', lab: 'Dacia 1300, făcută la Mioveni', ro: true, roTxt: 'făcută în România', kmh: 145, zoom: 1, thumbY: 0.6,
      t: 'În 1968, la uzina de la Colibași (azi Mioveni), lângă Pitești, a ieșit prima mașină Dacia, iar din 1969 s-a fabricat celebra Dacia 1300, după un model al firmei franceze Renault. Aproape fiecare familie din România își dorea una! S-au făcut aproape 2 milioane, până în 2004. Azi, mașinile Dacia se vând în toată Europa.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#5a9ee0', '#e0eef8'); H.clouds(c, W, k, t, 6, 10 * k, gy - 90 * k, 4);
        /* Carpații */
        c.fillStyle = '#8a9ab8'; c.beginPath(); c.moveTo(0, gy - 20 * k); const o1 = t * 28 * k * 0.08; for (let x = 0; x <= W + 10; x += 10) { const v = Math.abs(Math.sin((x + o1) / (50 * k))) * 0.6 + Math.abs(Math.sin((x + o1) / (23 * k) + 1)) * 0.4; c.lineTo(x, gy - 30 * k - v * 60 * k); } c.lineTo(W, gy); c.lineTo(0, gy); c.fill();
        c.fillStyle = '#7a8aa8'; c.beginPath(); c.moveTo(0, gy); for (let x = 0; x <= W + 10; x += 10) { const v = Math.abs(Math.sin((x + o1 * 1.6) / (38 * k) + 2)); c.lineTo(x, gy - 18 * k - v * 34 * k); } c.lineTo(W, gy); c.fill();
        H.hills(c, W, gy - 8 * k, 10 * k, '#6a9a58', 6, t * 28 * k * 0.3); pines(c, W, gy - 2 * k, k, t, 28, '#2e5a3a');
        c.fillStyle = '#9a9a8a'; c.fillRect(0, gy - 4 * k, W, 4 * k); H.road(c, W, gy + 2 * k, k, t, 28);
        at(c, cx, gy + 22 * k, k, (c) => {
          const rot = t * 28 / 15, col = '#ece6d4';
          c.beginPath(); c.moveTo(-78, -26); c.lineTo(-78, -44); c.lineTo(-44, -48); c.lineTo(-30, -70); c.lineTo(18, -70); c.lineTo(34, -48); c.lineTo(76, -46); c.lineTo(80, -40); c.lineTo(80, -24); c.lineTo(-78, -24); c.closePath(); H.rpoly(c, [[-78, -11, 3], [-78, -44, 3], [-44, -48, 4], [-30, -70, 4], [18, -70, 4], [34, -48, 3], [76, -46, 3], [80, -40, 2], [80, -11, 3]], 3); H.fill(c, col, -70, -11, '#6a6458');
          c.beginPath(); c.moveTo(-40, -48); c.lineTo(-28, -66); c.lineTo(-6, -66); c.lineTo(-6, -48); c.closePath(); glass(c, '#bfe0ee', [[-19, -55, 7, { shirt: '#f2b632', hair: '#8a4a22' }]], t);
          c.beginPath(); c.moveTo(-2, -48); c.lineTo(-2, -66); c.lineTo(16, -66); c.lineTo(28, -48); c.closePath(); glass(c, '#bfe0ee', [[8, -56, 7.6, { age: 'adult', shirt: '#2f6f98' }]], t);
          c.fillStyle = '#c8ccd0'; c.fillRect(-80, -30, 10, 4); c.fillRect(72, -30, 10, 4); c.fillStyle = '#4a4a50'; c.fillRect(-70, -38, 142, 1.4);
          c.fillStyle = '#f4f0d0'; c.fillRect(76, -42, 4, 6); c.fillStyle = '#c8302a'; c.fillRect(-79, -42, 3, 6);
          c.strokeStyle = 'rgba(80,76,66,0.6)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-4, -46); c.lineTo(-4, -28); c.moveTo(30, -46); c.lineTo(32, -28); c.stroke(); c.fillStyle = '#9a9aa0'; c.fillRect(-14, -42, 6, 1.4); c.fillRect(20, -42, 6, 1.4);
          for (const x of [-50, 52]) { c.beginPath(); c.arc(x, -15, 17.5, 2.9, 0.24); c.fillStyle = '#2a2622'; c.fill(); }
          
          H.wheel(c, -50, -15, 14, rot, { rim: 0.6, col: '#d8dce0' }); H.wheel(c, 52, -15, 14, rot, { rim: 0.6, col: '#d8dce0' });
          c.fillStyle = '#ffd400'; c.fillRect(-78, -34, 8, 4); c.fillStyle = '#2a4aa8'; c.fillRect(-78, -34, 2.6, 4); c.fillStyle = '#c8302a'; c.fillRect(-72.6, -34, 2.6, 4);
        });
      } },
    { y: 1997, n: 'Mașina hibrid', lab: 'Toyota Prius', kmh: 160, zoom: 1, thumbY: 0.6,
      t: 'Primul automobil hibrid fabricat în număr mare: are și motor pe benzină, și motor electric cu baterie. Când frânezi, mașina își încarcă singură bateria (punctele verzi). Prin oraș merge mult pe electric, iar la drum lung pornește și motorul pe benzină. Consumă mai puțin și poluează mai puțin.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#5aa0e4', '#dcecf8'); city(c, W, gy - 2 * k, k, t, 22, ['#c8d0d8', '#a8b8c8', '#d8c8b8', '#b8c8b8'], 11);
        c.fillStyle = '#b8b0a4'; c.fillRect(0, gy - 4 * k, W, 4 * k); H.road(c, W, gy + 2 * k, k, t, 22);
        at(c, cx, gy + 22 * k, k, (c) => {
          const rot = t * 22 / 15, col = '#b8c4c8';
          c.beginPath(); H.rpoly(c, [[-76, -11, 3], [-78, -44, 6], [-58, -52, 10], [-26, -72, 14], [12, -72, 12], [46, -50, 10], [76, -42, 8], [80, -11, 3]], 4); H.fill(c, col, -72, -11, '#5a6468');
          c.beginPath(); H.rpoly(c, [[-56, -50, 4], [-28, -68, 8], [-4, -68, 2], [-4, -50, 2]], 3); glass(c, '#bfe0ee', [[-22, -57, 7.4, { shirt: '#e8553c', hair: '#4a2530' }]], t);
          c.beginPath(); H.rpoly(c, [[0, -50, 2], [0, -68, 2], [10, -68, 6], [38, -50, 3]], 3); glass(c, '#bfe0ee', [[11, -57, 7.6, { age: 'adult', shirt: '#7a4fb0', hairStyle: 'long', hair: '#7a3a1c' }]], t);
          for (const x of [-50, 52]) { c.beginPath(); c.arc(x, -15, 17.5, 2.9, 0.24); c.fillStyle = '#2a2a2e'; c.fill(); }
          c.fillStyle = '#f4f0d0'; c.beginPath(); c.ellipse(76, -38, 3, 3, 0, 0, 7); c.fill(); c.fillStyle = '#d83a2a'; c.fillRect(-79, -42, 3, 6);
          /* „vedere prin caroserie”: motorul în față, bateria în spate, energia care curge */
          const brake = Math.sin(t * 0.6) < 0;
          c.beginPath(); Art.roundRectPath(c, 46, -40, 22, 12, 2); c.fillStyle = 'rgba(240,140,60,0.85)'; c.fill(); c.strokeStyle = 'rgba(120,50,10,0.8)'; c.lineWidth = 0.8; c.stroke();
          c.beginPath(); Art.roundRectPath(c, -62, -40, 26, 10, 2); c.fillStyle = 'rgba(80,210,120,0.9)'; c.fill(); c.stroke(); c.fillStyle = '#1a4a2a'; c.fillRect(-56, -37, 4, 4); c.fillRect(-48, -37, 4, 4); c.fillRect(-40, -37, 4, 4);
          c.fillStyle = brake ? '#5ee7a0' : '#ffd166'; for (let i = 0; i < 8; i++) { const u = ((t * 0.6 + i / 8) % 1), x = brake ? 52 - u * 100 : -50 + u * 100; c.beginPath(); c.arc(x, -26, 1.8, 0, 7); c.fill(); }
          H.wheel(c, -50, -15, 14, rot, { rim: 0.62, col: '#d8dce0' }); H.wheel(c, 52, -15, 14, rot, { rim: 0.62, col: '#d8dce0' });
        });
        const brake = Math.sin(t * 0.6) < 0; Art.label(c, brake ? 'frânează: încarcă bateria' : 'merge cu energie din baterie', cx, gy - 92 * k, { size: Math.max(11, 7.5 * k), bg: brake ? 'rgba(20,90,50,0.9)' : 'rgba(110,80,10,0.9)' });
      } },
    { y: 2008, n: 'Mașina electrică modernă', lab: 'Tesla Roadster', kmh: 200, zoom: 1, thumbY: 0.62,
      t: 'Tesla Roadster a arătat că o mașină electrică poate fi rapidă și poate merge sute de kilometri cu o singură încărcare, datorită bateriilor cu litiu (ca cele din telefon, dar mult mai multe). Azi, tot mai multe mașini sunt electrice: se încarcă din priză, nu au țeavă de eșapament și sunt foarte silențioase.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#3a5aa0', '#f0c8a0'); city(c, W, gy - 2 * k, k, 0, 0, ['#5a6a8a', '#6a7a9a', '#4a5a7a'], 13);
        H.ground(c, W, Hh, gy - 2 * k, '#6a7078', '#4a5058'); c.strokeStyle = '#e8e8e8'; c.lineWidth = 1.4 * k; for (const x of [-110, 110]) { c.beginPath(); c.moveTo(cx + x * k, gy + 2 * k); c.lineTo(cx + x * k - 14 * k, gy + 30 * k); c.stroke(); }
        /* stâlpul de încărcare și cablul */
        const px = cx - 120 * k, py = gy + 4 * k; c.beginPath(); Art.roundRectPath(c, px - 9 * k, py - 64 * k, 18 * k, 64 * k, 4 * k); H.fill(c, '#e8ecf0', py - 64 * k, py, '#6a7078', 1);
        c.fillStyle = '#1a2a3a'; c.fillRect(px - 6 * k, py - 58 * k, 12 * k, 10 * k); c.fillStyle = '#5ee7a0'; c.font = '800 ' + Math.round(6 * k) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('⚡', px, py - 50.5 * k);
        const sx = px + 9 * k, sy = py - 30 * k, ex = cx - 62 * k, ey = gy - 12 * k;
        c.strokeStyle = '#2a2a2e'; c.lineWidth = 2.6 * k; c.beginPath(); c.moveTo(sx, sy); c.bezierCurveTo(sx + 30 * k, sy + 40 * k, ex - 20 * k, ey + 30 * k, ex, ey); c.stroke();
        c.fillStyle = '#5ee7a0'; for (let i = 0; i < 6; i++) { const u = ((t * 0.5 + i / 6) % 1), a = 1 - u; const bx = a * a * a * sx + 3 * a * a * u * (sx + 30 * k) + 3 * a * u * u * (ex - 20 * k) + u * u * u * ex, by = a * a * a * sy + 3 * a * a * u * (sy + 40 * k) + 3 * a * u * u * (ey + 30 * k) + u * u * u * ey; c.beginPath(); c.arc(bx, by, 1.8 * k, 0, 7); c.fill(); }
        at(c, cx, gy + 22 * k, k, (c) => {
          const col = '#d02a2a';
          c.beginPath(); H.rpoly(c, [[-74, -11, 3], [-76, -40, 6], [-50, -44, 8], [-26, -60, 12], [8, -60, 10], [30, -44, 10], [72, -36, 10], [78, -11, 3]], 4); H.fill(c, col, -60, -11, '#5a0a0a');
          c.beginPath(); H.rpoly(c, [[-22, -44, 2], [-20, -56, 6], [6, -56, 6], [24, -44, 2]], 3); glass(c, '#bcd6ea', [[-2, -49, 6.6, { age: 'adult', shirt: '#f2b632' }]], t);
          for (const x of [-48, 50]) { c.beginPath(); c.arc(x, -15, 17.5, 2.9, 0.24); c.fillStyle = '#1a1a1e'; c.fill(); }
          c.fillStyle = '#2a2a2e'; c.fillRect(-60, -30, 120, 3);
          c.fillStyle = '#f4f4f0'; c.beginPath(); c.ellipse(72, -34, 4, 2, -0.2, 0, 7); c.fill();
          H.wheel(c, -48, -14, 14, 0, { rim: 0.7, col: '#9aa0a8' }); H.wheel(c, 50, -14, 14, 0, { rim: 0.7, col: '#9aa0a8' });
        });
        /* indicatorul bateriei care se umple */
        const lv = (t * 0.08) % 1, bx = cx + 90 * k, by = gy - 96 * k; c.beginPath(); Art.roundRectPath(c, bx, by, 50 * k, 18 * k, 3 * k); c.fillStyle = 'rgba(10,15,30,0.85)'; c.fill(); c.strokeStyle = '#e8ecf0'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#e8ecf0'; c.fillRect(bx + 50 * k, by + 5 * k, 3 * k, 8 * k);
        c.fillStyle = lv > 0.2 ? '#5ee7a0' : '#ffd166'; c.fillRect(bx + 3 * k, by + 3 * k, (44 * k) * lv, 12 * k);
        Art.text(c, Math.round(lv * 100) + '%', bx + 25 * k, by + 9.5 * k, { size: Math.max(10, 7 * k), weight: 800 });
      } },
    { y: 2020, n: 'Mașina care se conduce singură', lab: 'Taxiul fără șofer', cam: 1, zoom: 1, thumbY: 0.6,
      t: 'Unele mașini pot merge fără șofer! Au camere, radar și un senzor care se învârte pe acoperiș (lidar) și „vede” tot ce e în jur cu raze de lumină. Un calculator recunoaște oamenii, semafoarele și celelalte mașini și hotărăște când să frâneze sau să vireze. Din 2020, în unele orașe din SUA, poți chema un taxi fără șofer.',
      draw(c, W, Hh, k, t, gy, cx) {
        H.sky(c, W, Hh, '#5aa0e4', '#dcecf8'); city(c, W, gy - 2 * k, k, t, 6, ['#c8d0d8', '#a8b8c8', '#d8c8b8', '#9ab0c0'], 17);
        c.fillStyle = '#b8b0a4'; c.fillRect(0, gy - 4 * k, W, 4 * k); H.road(c, W, gy + 2 * k, k, t, 6);
        /* trecerea de pietoni și un om care traversează */
        const zx = cx + 120 * k; c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 4; i++) c.fillRect(zx + i * 7 * k, gy - 1 * k, 4 * k, 22 * k);
        const px = zx + 12 * k, py = gy + 14 * k;
        /* razele lidarului care mătură zona */
        const lx = cx - 6 * k, ly = gy - 58 * k, a0 = t * 2.4;
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const a = a0 + i * 0.35, r = 150 * k; c.strokeStyle = 'rgba(94,231,255,' + (0.05 + 0.25 * Math.max(0, Math.cos(i * 0.35))) + ')'; c.lineWidth = 1; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(a) * r, ly + Math.abs(Math.sin(a)) * r * 0.5); c.stroke(); } c.restore();
        c.strokeStyle = 'rgba(94,231,255,0.35)'; c.setLineDash([4, 4]); for (const r of [60, 110]) { c.beginPath(); c.ellipse(lx, gy + 10 * k, r * k, r * 0.18 * k, 0, 0, 7); c.stroke(); } c.setLineDash([]);
        H.person(c, px, py, 30 * k, t, { pose: 'walk', shirt: '#e05a5a', pants: '#3a3a5a', hairStyle: 'pony', seed: 9, flip: true });
        c.strokeStyle = '#5ee7a0'; c.lineWidth = 2; c.strokeRect(px - 10 * k, py - 34 * k, 20 * k, 36 * k); Art.label(c, 'om: frânează', px, py - 42 * k, { size: Math.max(10, 6.5 * k), bg: 'rgba(20,90,50,0.92)', border: false });
        at(c, cx, gy + 22 * k, k, (c) => {
          const rot = t * 6 / 15, col = '#f2f4f6';
          c.beginPath(); H.rpoly(c, [[-74, -11, 3], [-76, -60, 8], [-60, -74, 10], [16, -74, 10], [44, -54, 10], [74, -46, 8], [78, -11, 3]], 4); H.fill(c, col, -74, -11, '#6a7078');
          c.beginPath(); H.rpoly(c, [[-66, -54, 3], [-58, -68, 5], [-20, -68, 2], [-20, -54, 2]], 3); glass(c, '#bfe0ee', [[-50, -59, 7.2, { shirt: '#e8553c' }], [-32, -60, 7.4, { age: 'old', shirt: '#4a9a58' }]], t);
          c.beginPath(); H.rpoly(c, [[-16, -54, 2], [-16, -68, 2], [12, -68, 6], [32, -54, 3]], 3); glass(c, '#4a6a8a');
          
          for (const x of [-50, 52]) { c.beginPath(); c.arc(x, -15, 17.5, 2.9, 0.24); c.fillStyle = '#2a2a2e'; c.fill(); }
          c.fillStyle = '#2a8ad0'; c.fillRect(-74, -40, 152, 3);
          /* lidarul care se învârte, pe acoperiș */
          c.beginPath(); Art.roundRectPath(c, -14, -86, 16, 12, 3); H.fill(c, '#3a3a40', -86, -74, '#1a1a1e', 0.8); const sp = (t * 2.4) % 6.283; c.fillStyle = '#5ee7ff'; c.fillRect(-12 + ((Math.sin(sp) + 1) / 2) * 10, -83, 2, 6);
          c.fillStyle = '#3a3a40'; c.beginPath(); c.arc(76, -30, 3, 0, 7); c.fill(); c.beginPath(); c.arc(-60, -76, 2.4, 0, 7); c.fill();
          c.fillStyle = '#f4f4f0'; c.beginPath(); c.ellipse(74, -40, 3, 2, 0, 0, 7); c.fill();
          H.wheel(c, -50, -15, 14, rot, { rim: 0.66, col: '#c8ccd4' }); H.wheel(c, 52, -15, 14, rot, { rim: 0.66, col: '#c8ccd4' });
        });
        Art.label(c, 'fără șofer', cx - 30 * k, gy - 96 * k, { size: Math.max(10, 6.5 * k), tx: cx - 18 * k, ty: gy - 30 * k });
      } }
  ];

  Evo.module({ id: 'carevo', cam: 1.25, title: 'Evoluția mașinilor', sub: 'De la carul cu abur la mașina care se conduce singură',
    intro: 'Cum s-au schimbat mașinile în 250 de ani? Apasă <b>Următor ›</b> sau <b>Derulează</b>: de la carul cu abur al lui Cugnot, la Ford T, la <b>Dacia 1300</b> și până la mașinile electrice și cele fără șofer. Bara de jos compară vitezele.',
    hold: 8, thumb: 6, items });
})();
