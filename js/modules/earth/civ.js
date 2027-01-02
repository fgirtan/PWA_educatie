/* Modul: Evoluția civilizației — diorame ilustrate pe epoci, repere desenate pe axă, curba populației */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 1 : d });
  const NOW = 2025, MAXA = 42025, EXP = 0.35;
  const xOf = (year) => 1 - Math.pow(Math.max(NOW - year, 0) / MAXA, EXP);
  const yearOf = (x) => Math.round(NOW - Math.pow(1 - x, 1 / EXP) * MAXA);
  const yTxt = (y) => y < 0 ? Math.abs(y) + ' î.Hr.' : y > 0 ? y + ' d.Hr.' : 'anul 0';
  const PER = [['Paleolitic: oamenii cavernelor', -40000, -10000, '#7a5a3a'], ['Neolitic', -10000, -3300, '#5a8a4a'], ['Epoca bronzului', -3300, -1200, '#b8803a'], ['Fierul și Antichitatea', -1200, 476, '#8a6aa0'], ['Evul Mediu', 476, 1492, '#6a7a9a'], ['Epoca modernă', 1492, 1760, '#4a8ab0'], ['Industrial', 1760, 1900, '#8a8a8a'], ['Azi', 1900, 2025, '#e0c040']];
  const POP = [[-40000, 1e6], [-20000, 2e6], [-10000, 4e6], [-5000, 5e6], [-3000, 14e6], [-1000, 50e6], [0, 200e6], [1000, 300e6], [1500, 460e6], [1800, 1.0e9], [1900, 1.6e9], [1950, 2.5e9], [2000, 6.1e9], [2025, 8.1e9]];
  const popAt = (y) => { if (y <= POP[0][0]) return POP[0][1]; for (let i = 1; i < POP.length; i++) if (y <= POP[i][0]) { const f = (y - POP[i - 1][0]) / (POP[i][0] - POP[i - 1][0]); return Math.exp(lerp(Math.log(POP[i - 1][1]), Math.log(POP[i][1]), f)); } return POP[POP.length - 1][1]; };
  const popTxt = (p) => p >= 1e9 ? fmt(p / 1e9, 1) + ' miliarde' : p >= 1e6 ? fmt(p / 1e6, p < 1e7 ? 1 : 0) + ' milioane' : fmt(p / 1e3, 0) + ' mii';
  const PERT = {
    'Paleolitic: oamenii cavernelor': 'Cea mai lungă perioadă din istoria oamenilor. Oamenii trăiau în grupuri mici, vânau animale (chiar și mamuți), culegeau fructe și rădăcini și se adăposteau în peșteri sau colibe din piei. Stăpâneau focul, făceau unelte din piatră și os și pictau pe pereții peșterilor.',
    'Neolitic': '„Epoca nouă a pietrei”: oamenii învață să cultive plante și să crească animale. Se așază în sate, construiesc case, fac vase de lut și țes haine. Apar primele orașe.',
    'Epoca bronzului': 'Oamenii amestecă cupru cu staniu și obțin bronzul. Apar primele regate și orașe mari, scrierea, roata la căruțe și piramidele.',
    'Fierul și Antichitatea': 'Fierul face uneltele mai ieftine și mai puternice. Este epoca Greciei și a Romei, a dacilor, a Chinei unite: filosofie, legi, drumuri și orașe mari.',
    'Evul Mediu': 'O mie de ani de castele, cavaleri, mănăstiri și orașe cu ziduri. Se nasc țările medievale, inclusiv Țara Românească și Moldova. În lumea arabă și în China se fac multe descoperiri.',
    'Epoca modernă': 'Tiparul, marile călătorii pe mare și știința schimbă lumea. Oamenii descoperă cum funcționează natura prin experimente.',
    'Epoca industrială': 'Mașinile cu abur și apoi electricitatea pun în mișcare fabrici, trenuri și vapoare. Orașele cresc foarte repede.',
    'Azi': 'Avioane, calculatoare, internet și telefoane inteligente: lumea e conectată ca niciodată, iar pe Pământ trăiesc peste 8 miliarde de oameni.'
  };
  /* e = emoji folosit doar în textele HTML; ic = desenul de pe axă */
  const M = [
    { y: -40000, e: '🔥', ic: 'fire', n: 'Oamenii cavernelor', t: 'Oamenii moderni ajung în Europa. Trăiesc din vânătoare și cules, se adăpostesc în peșteri și stăpânesc focul, care îi încălzește, îi apără de animale și le gătește hrana. În Peștera cu Oase (Caraș-Severin) s-au găsit unele dintre cele mai vechi oase de oameni moderni din Europa, de acum aproape 40.000 de ani!' },
    { y: -32000, e: '🎨', ic: 'cave', n: 'Picturile din peșteri', t: 'Pe pereții peșterilor, oamenii pictează cai, bizoni și mamuți cu cărbune și pământ colorat și își lasă conturul mâinilor. Unele dintre cele mai vechi picturi din Europa sunt în România, în Peștera Coliboaia (Bihor). Faimoasele picturi din Lascaux (Franța) au „doar” 17.000 de ani.' },
    { y: 1879, e: '💡', ic: 'bulb', n: 'Becul electric', t: 'Thomas Edison face un bec electric care ține mult timp aprins. Casele și străzile se luminează noaptea, fără lumânări și lămpi cu gaz. Timișoara a fost primul oraș din Europa cu străzi luminate electric (1884)!' },
    { y: -9000, e: '🌾', ic: 'wheat', n: 'Agricultura', t: 'Oamenii încep să cultive grâu și orz și să crească oi și capre. Nu mai trebuie să se mute după hrană: se așază în sate. Începe Neoliticul.' },
    { y: -3500, e: '🛞', ic: 'wheel', n: 'Roata', t: 'Apare roata (la început la olărit și apoi la căruțe), iar în Sumer, în Mesopotamia, se ridică primele orașe-stat, ca Uruk.' },
    { y: -3200, e: '✍️', ic: 'tablet', n: 'Scrierea', t: 'Sumerienii scriu pe tăblițe de lut cu semne în formă de pană (cuneiform). Cu scrierea, oamenii pot păstra legi, socoteli și povești.' },
    { y: -3100, e: '🔺', ic: 'pyramid', n: 'Egiptul Antic', t: 'Valea Nilului e unificată sub un faraon. Peste ~500 de ani se ridică Marea Piramidă din Giza (~2560 î.Hr.), construită cu mii de lucrători.' },
    { y: -508, e: '🏛️', ic: 'temple', n: 'Democrația în Atena', t: 'Cetățenii Atenei încep să voteze legile ei înșiși. Grecii pun bazele filosofiei, matematicii și teatrului.' },
    { y: -27, e: '🦅', ic: 'aqueduct', n: 'Imperiul Roman', t: 'Roma devine imperiu și construiește drumuri, apeducte și orașe în toată Europa. Latina e limba din care se naște și româna.' },
    { y: 476, e: '🏰', ic: 'castle', n: 'Evul Mediu', t: 'Cade Imperiul Roman de Apus. Încep castelele, cavalerii, mănăstirile și universitățile; în Orient înfloresc Bizanțul și lumea arabă (cu matematică, medicină și astronomie).' },
    { y: 1450, e: '📚', ic: 'book', n: 'Tiparul', t: 'Gutenberg inventează tiparul cu litere mobile. Cărțile se produc repede și ideile se răspândesc mai ușor: începe Renașterea.' },
    { y: 1492, e: '⛵', ic: 'ship', n: 'Marile descoperiri', t: 'Corăbiile traversează oceanele: Columb ajunge în America, iar în anii următori se leagă toate continentele. Începe epoca modernă.' },
    { y: 1769, e: '🏭', ic: 'factory', n: 'Revoluția industrială', t: 'Mașina cu abur (James Watt) pune în mișcare fabrici și locomotive. Orașele cresc, iar oamenii călătoresc și produc mult mai repede.' },
    { y: 1903, e: '✈️', ic: 'plane', n: 'Avionul', t: 'Frații Wright zboară 12 secunde cu primul avion cu motor. În mai puțin de 70 de ani, omul ajunge pe Lună.' },
    { y: 1928, e: '💊', ic: 'pill', n: 'Penicilina', t: 'Alexander Fleming descoperă penicilina, primul antibiotic. Medicina salvează milioane de vieți și oamenii trăiesc mult mai mult.' },
    { y: 1969, e: '🌕', ic: 'moon', n: 'Omul pe Lună', t: 'Misiunea Apollo 11: Neil Armstrong și Buzz Aldrin merg pe Lună. În același an apare ARPANET, strămoșul internetului.' },
    { y: 1991, e: '🌐', ic: 'web', n: 'World Wide Web', t: 'Pânza mondială (www) devine publică. Informația ajunge la distanță de un click, iar internetul leagă oamenii din toată lumea.' },
    { y: 2022, e: '🤖', ic: 'ai', n: 'Inteligența artificială', t: 'Programele de inteligență artificială învață din cantități uriașe de date și pot scrie, desena sau traduce. O nouă schimbare mare în felul în care muncim și învățăm.' }
  ].sort((a, b) => a.y - b.y);

  /* ================= ajutoare de desen ================= */
  const S = Art.shade;
  function poly(c, pts, close) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); if (close !== false) c.closePath(); }
  let lastFill = '#888888';
  const INK = '#2f2140';
  /* culori de hârtie colorată: aceeași nuanță, dar mai vie */
  const _viv = {};
  function vivid(col) { if (_viv[col]) return _viv[col]; if (col[0] !== '#' || col.length !== 7) return col; const q = Art.hex(col), m = (q[0] + q[1] + q[2]) / 3; return (_viv[col] = '#' + q.map((v) => Math.round(clamp(m + (v - m) * 1.38 + 6, 0, 255)).toString(16).padStart(2, '0')).join('')); }
  function fillV(c, col, x0, y0, x1, y1, hi, lo) { lastFill = col; c.fillStyle = vivid(col); c.fill(); Art.grainFill(c, x0, y0, x1, y1, { dark: 0.3, light: 0.26 }); }
  function edge(c, col, w) { c.strokeStyle = INK; c.lineWidth = w ? w * 1.7 : LWC * 1.7; c.lineJoin = 'round'; c.stroke(); }
  function box(c, x, y, w, h, col, sideW) {          /* cutie cu fața luminată și o latură în umbră (perspectivă simplă) */
    col = vivid(col); c.fillStyle = col; c.beginPath(); c.rect(x, y, w, h); c.fill(); if (Math.min(w, h) > LWC * 7) { Art.grainFill(c, x, y, x + w * 0.4, y + h, { dark: 0.26, light: 0.2 }); c.strokeStyle = INK; c.lineWidth = LWC * 1.5; c.lineJoin = 'round'; c.stroke(); }
    if (sideW) { c.fillStyle = S(col, -0.25); poly(c, [[x + w, y], [x + w + sideW, y - sideW * 0.5], [x + w + sideW, y + h - sideW * 0.5], [x + w, y + h]]); c.fill(); }
  }
  /* om mic, îmbrăcat, din profil (pentru diorame): picioare și brațe cu volum, cap cu păr,
     nas, ureche și ochi care clipește; privește spre mijlocul scenei, respiră și gesticulează lin */
  let SCX = 0, LWC = 1;                     // mijlocul dioramei curente și grosimea conturului
  function limbC(c, x0, y0, x1, y1, r0, r1, col) {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
    c.beginPath(); c.moveTo(x0 + nx * r0, y0 + ny * r0); c.lineTo(x1 + nx * r1, y1 + ny * r1); c.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2, true);
    c.lineTo(x0 - nx * r0, y0 - ny * r0); c.arc(x0, y0, r0, a - Math.PI / 2, a + Math.PI / 2, true); c.closePath();
    c.fillStyle = col; c.fill(); if (r0 > 1) { c.strokeStyle = INK; c.lineWidth = Math.max(0.7, r0 * 0.34); c.stroke(); }
  }
  let LWK = 1;
  function person(c, x, y, h, robe, skin, t, ph, hat) {
    /* personajele din carte: mai mari, cu capul rotund și fața care se vede */
    h *= h / LWK > 50 ? 1.15 : h / LWK > 38 ? 1.3 : 1.75;
    const d = x < SCX ? 1 : -1;
    const br = Math.sin(t * 1.6 + ph * 1.3), sway = Math.sin(t * 0.7 + ph) * h * 0.008;
    const gest = Math.max(0, Math.sin(t * 0.55 + ph * 2.1)), lw = Math.max(0.9, Math.min(LWC * 1.6, h * 0.04));
    const legC = S(robe, -0.38), skinD = S(skin, -0.16), shoe = '#3a2a1e';
    c.save(); c.translate(x + sway, y); c.scale(d, 1); c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.scale(1.3, 0.86);
    limbC(c, -h * 0.03, -h * 0.5, -h * 0.05, -h * 0.03, h * 0.045, h * 0.032, S(legC, -0.15));
    limbC(c, h * 0.035, -h * 0.5, h * 0.05, -h * 0.03, h * 0.048, h * 0.034, legC);
    for (const [fx, col] of [[-h * 0.05, S(shoe, -0.2)], [h * 0.05, shoe]]) { c.beginPath(); c.ellipse(fx + h * 0.035, -h * 0.018, h * 0.06, h * 0.022, 0, 0, 7); c.fillStyle = col; c.fill(); }
    /* brațul din spate */
    limbC(c, -h * 0.02, -h * 0.78, -h * 0.06, -h * 0.5, h * 0.034, h * 0.027, S(robe, -0.22));
    c.beginPath(); c.arc(-h * 0.06, -h * 0.48, h * 0.03, 0, 7); c.fillStyle = skinD; c.fill();
    /* veșmântul: umeri rotunzi, talie, poale până sub genunchi */
    const bw = 1 + br * 0.012;
    c.beginPath(); c.moveTo(-h * 0.1 * bw, -h * 0.8);
    c.quadraticCurveTo(-h * 0.02, -h * 0.85, h * 0.09 * bw, -h * 0.8);
    c.quadraticCurveTo(h * 0.14 * bw, -h * 0.66, h * 0.11, -h * 0.52);
    c.quadraticCurveTo(h * 0.15, -h * 0.36, h * 0.16, -h * 0.24);
    c.quadraticCurveTo(0, -h * 0.21, -h * 0.15, -h * 0.25);
    c.quadraticCurveTo(-h * 0.14, -h * 0.4, -h * 0.12, -h * 0.52);
    c.quadraticCurveTo(-h * 0.15, -h * 0.68, -h * 0.1 * bw, -h * 0.8); c.closePath();
    fillV(c, robe, -h * 0.15, 0, h * 0.15, 0, 0.16, 0.28); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
    c.strokeStyle = S(robe, -0.3); c.lineWidth = Math.max(0.8, h * 0.025); c.beginPath(); c.moveTo(-h * 0.12, -h * 0.52); c.quadraticCurveTo(0, -h * 0.5, h * 0.11, -h * 0.52); c.stroke();
    c.strokeStyle = Art.rgba('#000000', 0.12); c.lineWidth = Math.max(0.6, h * 0.012); c.beginPath(); c.moveTo(-h * 0.04, -h * 0.48); c.lineTo(-h * 0.06, -h * 0.26); c.moveTo(h * 0.05, -h * 0.48); c.lineTo(h * 0.07, -h * 0.26); c.stroke();
    /* brațul din față: atârnă și din când în când gesticulează */
    const ea = 0.15 + gest * 0.5, sx = h * 0.01, sy = -h * 0.77, ex = sx + Math.sin(0.08) * h * 0.15, ey = sy + h * 0.15;
    const wx = ex + Math.sin(ea) * h * 0.14, wy = ey + Math.cos(ea) * h * 0.14;
    limbC(c, sx, sy, ex, ey, h * 0.04, h * 0.032, S(robe, -0.06)); limbC(c, ex, ey, wx, wy, h * 0.03, h * 0.026, skin);
    c.beginPath(); c.arc(wx, wy, h * 0.036, 0, 7); c.fillStyle = skin; c.fill(); c.restore();
    /* capul */
    const r = h * 0.155, hy = -h * 0.8 + br * h * 0.004, hc = ['#3a2616', '#24170e', '#6a3d1e', '#4a2c18', '#8a5426'][ph % 5];
    c.scale(d, 1); window.People.head(c, h * 0.01 * d, hy, r, t + ph * 1.7, { age: h / LWK < 34 ? 6 : 'adult', hair: hc, skin: skin, mouth: 'smile', seed: ph, flip: d < 0, look: [0.35, 0], tilt: Math.sin(t * 0.8 + ph * 1.7) * 0.05 });
    if (hat) { c.beginPath(); c.moveTo(-r * 0.78, hy - r * 0.5); c.quadraticCurveTo(-r * 0.8, hy - r * 1.35, 0, hy - r * 1.4); c.quadraticCurveTo(r * 0.8, hy - r * 1.35, r * 0.78, hy - r * 0.5); c.closePath(); c.fillStyle = hat; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); c.beginPath(); c.ellipse(0, hy - r * 0.5, r * 1.3, r * 0.2, 0, 0, 7); c.fillStyle = S(hat, 0.14); c.fill(); c.stroke(); }
    c.restore();
  }
  function hills(c, W, y, amp, col, seed, step) { c.beginPath(); c.moveTo(0, y + amp * 3); for (let x = 0; x <= W + 8; x += step || 8) c.lineTo(x, y - amp * (0.5 + 0.5 * Art.noise1(x / W * 3 + seed))); c.lineTo(W, y + amp * 3); c.closePath(); c.fillStyle = col; c.fill(); Art.grainFill(c, 0, y - amp, 0, y + amp * 3, { dark: 0.3, light: 0.2 }); }
  function sky(c, W, H, kind) { const sc = Art.SCENE[kind === 'smog' ? 'day' : kind] || Art.SCENE.day, g = c.createLinearGradient(0, 0, 0, H * 0.75); g.addColorStop(0, sc[0]); g.addColorStop(1, sc[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); if (kind === 'smog') { c.fillStyle = 'rgba(150,140,125,0.35)'; c.fillRect(0, 0, W, H); } else if (kind === 'day') Art.star(c, W * 0.91, H * 0.15, H * 0.07, performance.now() / 1000, ['#ffdc5e', '#ffc23d', '#ffab3d', '#ee6f34'], { face: true, len: 0.7 }); }
  function ground(c, W, H, gy, a, b) { const g = c.createLinearGradient(0, gy, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, gy, W, H - gy); }
  function tree(c, x, y, h, col, kind) {
    c.save(); c.translate(x, y);
    if (kind === 'palm') {
      c.strokeStyle = '#7a5a36'; c.lineWidth = h * 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(h * 0.1, -h * 0.5, h * 0.05, -h); c.stroke();
      c.fillStyle = col; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; c.beginPath(); c.moveTo(h * 0.05, -h); c.quadraticCurveTo(h * 0.05 + Math.cos(a) * h * 0.3, -h + Math.sin(a) * h * 0.3 - h * 0.08, h * 0.05 + Math.cos(a) * h * 0.45, -h + Math.sin(a) * h * 0.3 + h * 0.12); c.quadraticCurveTo(h * 0.05 + Math.cos(a) * h * 0.2, -h + Math.sin(a) * h * 0.15, h * 0.05, -h); c.fill(); }
    } else if (kind === 'pine') {
      c.fillStyle = '#5a4030'; c.fillRect(-h * 0.03, -h * 0.15, h * 0.06, h * 0.15);
      c.fillStyle = col; for (let i = 0; i < 3; i++) { const yy = -h * (0.12 + i * 0.25), ww = h * (0.26 - i * 0.06); poly(c, [[-ww, yy], [0, yy - h * 0.4], [ww, yy]]); c.fill(); }
    } else if (kind === 'cypress') {
      c.fillStyle = col; c.beginPath(); c.ellipse(0, -h * 0.5, h * 0.12, h * 0.5, 0, 0, 7); c.fill();
    } else {
      c.fillStyle = '#5a4030'; c.fillRect(-h * 0.04, -h * 0.45, h * 0.08, h * 0.45);
      c.fillStyle = col; c.beginPath(); c.arc(-h * 0.14, -h * 0.55, h * 0.22, 0, 7); c.arc(h * 0.14, -h * 0.58, h * 0.22, 0, 7); c.arc(0, -h * 0.75, h * 0.26, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(-h * 0.08, -h * 0.82, h * 0.12, 0, 7); c.fill();
    }
    c.restore();
  }
  function flame(c, x, y, s, t) {          /* flacără mică, care explică focul (fără strălucire) */
    for (const [k, col] of [[1, '#e8602a'], [0.6, '#ffc14a']]) { const h = s * 2 * k * (1 + 0.06 * Math.sin(t * 3 + k * 4)), w = s * 0.7 * k, tip = Math.sin(t * 1.7 + k) * w * 0.2; c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w, y - h * 0.5, x + tip - w * 0.2, y - h * 0.7, x + tip, y - h); c.bezierCurveTo(x + tip + w * 0.3, y - h * 0.6, x + w, y - h * 0.45, x + w, y); c.closePath(); c.fillStyle = col; c.fill(); }
  }
  function smoke(c, x, y, s, t, col) {     /* fum de coș: câteva pufuri care urcă lent (explică arderea cărbunelui) */
    for (let i = 0; i < 5; i++) { const k = ((t * 0.12 + i / 5) % 1), r = s * (0.5 + k * 1.4); c.fillStyle = Art.rgba(col || '#8a8a8a', 0.45 * (1 - k)); c.beginPath(); c.arc(x + k * s * 3 + Math.sin(k * 6 + i) * s * 0.3, y - k * s * 6, r, 0, 7); c.fill(); }
  }

  /* ================= iconițele reperelor (desen în cercul unitate) ================= */
  const ICON = {
    fire(c) { c.strokeStyle = '#6a4a2a'; c.lineWidth = 0.16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.6, 0.7); c.lineTo(0.6, 0.45); c.moveTo(-0.6, 0.45); c.lineTo(0.6, 0.7); c.stroke(); for (const [s, col] of [[1, '#f08a2a'], [0.65, '#ffd04a'], [0.32, '#fff2b0']]) { c.beginPath(); c.moveTo(0, 0.55); c.bezierCurveTo(-0.55 * s, 0.4, -0.35 * s, -0.2 * s, 0, -0.8 * s); c.bezierCurveTo(0.12 * s, -0.4 * s, 0.6 * s, -0.1, 0.4 * s, 0.4); c.closePath(); c.fillStyle = col; c.fill(); } },
    flute(c) { c.save(); c.rotate(-0.4); c.beginPath(); Art.roundRectPath(c, -0.9, -0.14, 1.8, 0.28, 0.14); fillV(c, '#efe4cc', 0, -0.14, 0, 0.14, 0.15, 0.25); edge(c, 'rgba(90,70,40,0.6)', 0.04); c.fillStyle = '#5a4030'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-0.35 + i * 0.25, 0, 0.06, 0, 7); c.fill(); } c.restore(); },
    cave(c) { c.fillStyle = '#b08458'; c.fillRect(-1, -1, 2, 2); c.fillStyle = 'rgba(120,80,50,0.4)'; c.beginPath(); c.ellipse(0.4, -0.6, 0.5, 0.25, 0.3, 0, 7); c.fill(); c.fillStyle = '#9a2a1a'; c.beginPath(); c.moveTo(-0.65, 0.05); c.quadraticCurveTo(-0.55, -0.45, -0.1, -0.4); c.quadraticCurveTo(0.2, -0.55, 0.4, -0.35); c.quadraticCurveTo(0.6, -0.3, 0.62, -0.05); c.lineTo(0.5, 0.05); c.lineTo(0.5, 0.35); c.lineTo(0.4, 0.35); c.lineTo(0.36, 0.08); c.lineTo(-0.3, 0.1); c.lineTo(-0.35, 0.38); c.lineTo(-0.45, 0.38); c.lineTo(-0.5, 0.12); c.closePath(); c.fill(); c.fillStyle = 'rgba(40,20,10,0.75)'; c.beginPath(); c.ellipse(-0.6, 0.62, 0.15, 0.2, 0, 0, 7); c.fill(); },
    dog(c) { c.fillStyle = '#9a6a3a'; c.beginPath(); c.ellipse(-0.05, 0.05, 0.5, 0.24, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0.5, -0.25, 0.22, 0.18, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(0.58, -0.25); c.lineTo(0.85, -0.18); c.lineTo(0.62, -0.12); c.fill(); c.beginPath(); c.moveTo(0.4, -0.38); c.lineTo(0.42, -0.62); c.lineTo(0.52, -0.4); c.fill(); c.strokeStyle = '#9a6a3a'; c.lineWidth = 0.12; c.lineCap = 'round'; c.beginPath(); for (const x of [-0.4, -0.25, 0.2, 0.32]) { c.moveTo(x, 0.15); c.lineTo(x, 0.7); } c.moveTo(-0.5, -0.05); c.lineTo(-0.8, -0.4); c.stroke(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(0.55, -0.3, 0.035, 0, 7); c.fill(); },
    law(c) { c.strokeStyle = '#8a6a2a'; c.lineWidth = 0.08; c.beginPath(); c.moveTo(0, -0.75); c.lineTo(0, 0.7); c.moveTo(-0.65, -0.5); c.lineTo(0.65, -0.5); c.moveTo(-0.35, 0.7); c.lineTo(0.35, 0.7); c.stroke(); for (const x of [-0.65, 0.65]) { c.beginPath(); c.moveTo(x, -0.5); c.lineTo(x - 0.25, 0.1); c.moveTo(x, -0.5); c.lineTo(x + 0.25, 0.1); c.lineWidth = 0.03; c.stroke(); c.beginPath(); c.arc(x, 0.1, 0.27, 0, Math.PI); c.fillStyle = '#d8a83a'; c.fill(); } },
    torch(c) { c.beginPath(); c.moveTo(-0.15, -0.1); c.lineTo(0.15, -0.1); c.lineTo(0.06, 0.85); c.lineTo(-0.06, 0.85); c.closePath(); fillV(c, '#d8b040', -0.15, 0, 0.15, 0, 0.2, 0.3); c.beginPath(); c.ellipse(0, -0.12, 0.26, 0.08, 0, 0, 7); c.fillStyle = '#b08a2a'; c.fill(); c.beginPath(); c.moveTo(0, -0.15); c.bezierCurveTo(-0.35, -0.3, -0.15, -0.65, 0, -0.9); c.bezierCurveTo(0.1, -0.6, 0.35, -0.45, 0, -0.15); c.fillStyle = '#f08a2a'; c.fill(); c.beginPath(); c.moveTo(0, -0.18); c.bezierCurveTo(-0.15, -0.3, -0.08, -0.5, 0, -0.62); c.bezierCurveTo(0.06, -0.48, 0.16, -0.36, 0, -0.18); c.fillStyle = '#ffe07a'; c.fill(); },
    crown(c) { c.beginPath(); c.moveTo(-0.75, 0.45); c.lineTo(-0.8, -0.35); c.lineTo(-0.4, 0.0); c.lineTo(0, -0.55); c.lineTo(0.4, 0.0); c.lineTo(0.8, -0.35); c.lineTo(0.75, 0.45); c.closePath(); fillV(c, '#f2c64a', 0, -0.5, 0, 0.45, 0.25, 0.25); edge(c, 'rgba(120,80,20,0.7)', 0.04); c.fillStyle = '#c8302a'; for (const x of [-0.4, 0, 0.4]) { c.beginPath(); c.arc(x, 0.25, 0.09, 0, 7); c.fill(); } },
    flag(c) { c.fillStyle = '#6a4a2a'; c.fillRect(-0.72, -0.85, 0.08, 1.7); const w = 0.45; [['#2a4aa8', 0], ['#f4d03a', 1], ['#c8302a', 2]].forEach(([col, i]) => { c.fillStyle = col; c.fillRect(-0.64 + i * w, -0.75, w, 0.95); }); },
    bulb(c) { c.beginPath(); c.arc(0, -0.2, 0.52, Math.PI * 0.8, Math.PI * 2.2); c.lineTo(0.2, 0.45); c.lineTo(-0.2, 0.45); c.closePath(); const g = c.createRadialGradient(0, -0.3, 0.05, 0, -0.2, 0.6); g.addColorStop(0, '#fffbe0'); g.addColorStop(1, '#f4d04a'); c.fillStyle = g; c.fill(); edge(c, 'rgba(120,90,20,0.6)', 0.04); c.fillStyle = '#8a8a8a'; c.fillRect(-0.22, 0.45, 0.44, 0.3); c.strokeStyle = '#c86a2a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.15, 0.4); c.lineTo(-0.1, -0.15); c.lineTo(0.1, -0.15); c.lineTo(0.15, 0.4); c.stroke(); },
    car(c) { c.beginPath(); c.moveTo(-0.85, 0.3); c.lineTo(-0.8, -0.05); c.lineTo(-0.35, -0.1); c.lineTo(-0.2, -0.45); c.lineTo(0.35, -0.45); c.lineTo(0.45, -0.1); c.lineTo(0.85, -0.05); c.lineTo(0.88, 0.3); c.closePath(); fillV(c, '#2a4a7a', 0, -0.45, 0, 0.3, 0.2, 0.25); c.fillStyle = '#bfe0f4'; c.fillRect(-0.12, -0.38, 0.4, 0.26); for (const x of [-0.5, 0.5]) { c.beginPath(); c.arc(x, 0.32, 0.22, 0, 7); c.fillStyle = '#222'; c.fill(); c.beginPath(); c.arc(x, 0.32, 0.09, 0, 7); c.fillStyle = '#ccc'; c.fill(); } },
    satellite(c) { c.strokeStyle = '#8a8a8a'; c.lineWidth = 0.04; c.beginPath(); for (const [a, l] of [[2.4, 0.95], [2.7, 0.9], [3.6, 0.95], [3.9, 0.9]]) { c.moveTo(0, 0); c.lineTo(Math.cos(a) * l + 0.2, Math.sin(a) * l * 0.5 + 0.1); } c.stroke(); c.beginPath(); c.arc(0.15, -0.05, 0.38, 0, 7); const g = c.createRadialGradient(0.02, -0.18, 0.05, 0.15, -0.05, 0.4); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8a929a'); c.fillStyle = g; c.fill(); edge(c, 'rgba(60,60,60,0.6)', 0.03); },
    computer(c) { c.beginPath(); Art.roundRectPath(c, -0.75, -0.65, 1.5, 1.0, 0.08); fillV(c, '#d8d4c8', 0, -0.65, 0, 0.35, 0.15, 0.2); c.fillStyle = '#1a3a2a'; c.fillRect(-0.62, -0.53, 1.24, 0.76); c.strokeStyle = '#4ae08a'; c.lineWidth = 0.04; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(-0.5, -0.38 + i * 0.2); c.lineTo(0.2 - i * 0.15, -0.38 + i * 0.2); } c.stroke(); c.fillStyle = '#b8b4a8'; c.fillRect(-0.15, 0.35, 0.3, 0.2); c.fillRect(-0.45, 0.55, 0.9, 0.12); },
    gobekli(c) { for (const [x, h] of [[-0.4, 1.2], [0.38, 1.0]]) { c.beginPath(); c.rect(x - 0.13, 0.75 - h, 0.26, h); c.rect(x - 0.32, 0.75 - h - 0.22, 0.64, 0.24); fillV(c, '#c8b48e', x - 0.3, 0, x + 0.3, 0); edge(c, 'rgba(60,45,25,0.6)', 0.04); c.strokeStyle = '#7d6a4a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x - 0.06, 0.1 - h * 0.3); c.quadraticCurveTo(x + 0.06, -h * 0.3, x - 0.04, 0.3 - h * 0.2); c.stroke(); } c.fillStyle = '#8a7a52'; c.fillRect(-0.85, 0.72, 1.7, 0.14); },
    wheat(c) { for (const [dx, a] of [[-0.35, -0.25], [0, 0], [0.35, 0.25]]) { c.save(); c.translate(dx, 0.85); c.rotate(a); c.strokeStyle = '#a8883a'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1.0); c.stroke(); for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { c.save(); c.translate(0, -1.05 + i * 0.13); c.rotate(sd * 0.5); c.fillStyle = S('#e0b44a', -i * 0.04); c.beginPath(); c.ellipse(sd * 0.07, 0, 0.06, 0.12, 0, 0, 7); c.fill(); c.restore(); } c.restore(); } },
    town(c) { const B = [[-0.85, 0.1, 0.55, 0.6], [-0.35, -0.15, 0.55, 0.85], [0.15, 0.05, 0.6, 0.65]]; for (const [x, y, w, h] of B) { box(c, x, y, w, h, '#c9a678', 0.12); c.strokeStyle = 'rgba(80,55,30,0.5)'; c.lineWidth = 0.03; c.strokeRect(x, y, w, h); c.fillStyle = '#5a3e24'; c.fillRect(x + w * 0.4, y + h * 0.35, w * 0.2, w * 0.25); } c.strokeStyle = '#6a4a2a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.1, -0.15); c.lineTo(-0.05, -0.6); c.moveTo(0.05, -0.15); c.lineTo(0.1, -0.6); for (let i = 0; i < 4; i++) { c.moveTo(-0.09 + i * 0.012, -0.22 - i * 0.11); c.lineTo(0.07 + i * 0.012, -0.22 - i * 0.11); } c.stroke(); },
    pot(c) { c.beginPath(); c.moveTo(-0.3, -0.75); c.lineTo(0.3, -0.75); c.quadraticCurveTo(0.25, -0.5, 0.6, -0.15); c.quadraticCurveTo(0.85, 0.25, 0.45, 0.7); c.lineTo(-0.45, 0.7); c.quadraticCurveTo(-0.85, 0.25, -0.6, -0.15); c.quadraticCurveTo(-0.25, -0.5, -0.3, -0.75); c.closePath(); fillV(c, '#e2b98a', -0.6, 0, 0.6, 0, 0.12, 0.25); edge(c, 'rgba(90,50,20,0.6)', 0.04); c.save(); c.clip(); c.lineWidth = 0.09; c.strokeStyle = '#a63a22'; for (const sx of [-0.3, 0.3]) { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.3, r = 0.03 + i * 0.006; c.lineTo(sx + Math.cos(a) * r, 0.05 + Math.sin(a) * r); } c.stroke(); } c.strokeStyle = '#2a1a12'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.7, -0.35); c.quadraticCurveTo(0, -0.2, 0.7, -0.35); c.moveTo(-0.7, 0.45); c.quadraticCurveTo(0, 0.6, 0.7, 0.45); c.stroke(); c.restore(); },
    copper(c) { c.beginPath(); c.moveTo(-0.8, -0.35); c.quadraticCurveTo(0, -0.15, 0.8, -0.35); c.quadraticCurveTo(0.6, 0, 0.8, 0.35); c.quadraticCurveTo(0, 0.15, -0.8, 0.35); c.quadraticCurveTo(-0.6, 0, -0.8, -0.35); fillV(c, '#c8733a', -0.8, -0.4, 0.8, 0.4, 0.25, 0.3); edge(c, 'rgba(90,40,10,0.6)', 0.04); c.fillStyle = 'rgba(255,220,180,0.4)'; c.beginPath(); c.ellipse(-0.25, -0.12, 0.35, 0.06, -0.1, 0, 7); c.fill(); c.beginPath(); c.ellipse(0.45, 0.62, 0.22, 0.15, 0.3, 0, 7); fillV(c, '#f0c040', 0.2, 0.5, 0.65, 0.75, 0.3, 0.2); },
    wheel(c) { c.lineWidth = 0.17; c.strokeStyle = '#7a5230'; c.beginPath(); c.arc(0, 0, 0.75, 0, 7); c.stroke(); c.strokeStyle = '#a07040'; c.lineWidth = 0.06; c.beginPath(); c.arc(0, 0, 0.75, 0, 7); c.stroke(); c.lineWidth = 0.1; c.strokeStyle = '#8a6038'; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 0.7, Math.sin(a) * 0.7); } c.stroke(); c.beginPath(); c.arc(0, 0, 0.17, 0, 7); fillV(c, '#6a4428', -0.2, -0.2, 0.2, 0.2); },
    bronze(c) { c.save(); c.rotate(-0.5); c.fillStyle = '#6a4a2a'; c.fillRect(-0.06, -0.9, 0.12, 1.75); c.beginPath(); c.moveTo(0.06, -0.55); c.lineTo(0.55, -0.75); c.quadraticCurveTo(0.7, -0.4, 0.55, -0.05); c.lineTo(0.06, -0.25); c.closePath(); fillV(c, '#c09040', 0, -0.8, 0.6, 0, 0.3, 0.25); edge(c, 'rgba(80,50,10,0.6)', 0.04); c.restore(); },
    tablet(c) { c.beginPath(); Art.roundRectPath(c, -0.6, -0.8, 1.2, 1.55, 0.18); fillV(c, '#c7a27a', -0.6, -0.8, 0.6, 0.8, 0.15, 0.25); edge(c, 'rgba(90,60,30,0.6)', 0.04); c.fillStyle = '#7a5a3a'; for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { const x = -0.42 + k * 0.27 + (r % 2) * 0.06, y = -0.58 + r * 0.28; poly(c, [[x, y], [x + 0.14, y + 0.04], [x, y + 0.09]]); c.fill(); } c.strokeStyle = 'rgba(90,60,30,0.4)'; c.lineWidth = 0.03; c.beginPath(); for (let r = 1; r < 5; r++) { c.moveTo(-0.5, -0.64 + r * 0.28); c.lineTo(0.5, -0.64 + r * 0.28); } c.stroke(); },
    pyramid(c) { c.fillStyle = '#f2c64a'; c.beginPath(); c.arc(0.5, -0.5, 0.2, 0, 7); c.fill(); for (const [x, s] of [[0.35, 0.55], [-0.25, 0.85]]) { poly(c, [[x - s, 0.7], [x, 0.7 - s * 1.15], [x + s, 0.7]]); c.fillStyle = '#e0bb78'; c.fill(); poly(c, [[x, 0.7 - s * 1.15], [x + s, 0.7], [x + s * 0.25, 0.7]]); c.fillStyle = '#b48a50'; c.fill(); } c.fillStyle = '#c8a466'; c.fillRect(-0.95, 0.7, 1.9, 0.12); },
    iron(c) { c.beginPath(); c.moveTo(-0.7, 0.05); c.lineTo(0.55, 0.05); c.quadraticCurveTo(0.9, 0.05, 0.85, -0.12); c.lineTo(0.6, -0.15); c.lineTo(-0.6, -0.15); c.closePath(); c.moveTo(-0.3, 0.05); c.lineTo(0.3, 0.05); c.lineTo(0.2, 0.45); c.lineTo(0.45, 0.6); c.lineTo(-0.45, 0.6); c.lineTo(-0.2, 0.45); c.closePath(); fillV(c, '#5d636e', -0.7, -0.2, 0.7, 0.6, 0.3, 0.3); c.save(); c.translate(-0.1, -0.45); c.rotate(-0.6); c.fillStyle = '#8a6038'; c.fillRect(-0.05, -0.1, 0.1, 0.75); c.beginPath(); c.rect(-0.28, -0.3, 0.56, 0.22); fillV(c, '#7a808a', -0.3, -0.3, 0.3, -0.1, 0.3, 0.3); c.restore(); },
    temple(c) { poly(c, [[-0.9, -0.35], [0, -0.78], [0.9, -0.35]]); fillV(c, '#efe6d0', 0, -0.8, 0, -0.35, 0.1, 0.15); edge(c, 'rgba(100,90,70,0.5)', 0.03); c.fillStyle = '#e2d6bc'; c.fillRect(-0.85, -0.38, 1.7, 0.13); for (let i = 0; i < 6; i++) { const x = -0.72 + i * 0.288; c.beginPath(); c.rect(x - 0.065, -0.25, 0.13, 0.82); fillV(c, '#f2ead8', x - 0.07, 0, x + 0.07, 0, 0.1, 0.3); } c.fillStyle = '#d8ccb0'; c.fillRect(-0.92, 0.57, 1.84, 0.1); c.fillRect(-0.98, 0.67, 1.96, 0.1); },
    wall(c) { c.fillStyle = '#7a9a5a'; c.beginPath(); c.moveTo(-1, 0.9); c.quadraticCurveTo(-0.3, -0.1, 1, 0.3); c.lineTo(1, 1); c.lineTo(-1, 1); c.fill(); c.fillStyle = '#b8a890'; c.beginPath(); c.moveTo(-0.95, 0.55); c.quadraticCurveTo(-0.3, -0.22, 0.95, 0.12); c.lineTo(0.95, 0.3); c.quadraticCurveTo(-0.3, 0.0, -0.95, 0.72); c.fill(); for (let i = 0; i < 9; i++) { const k = i / 8, x = lerp(-0.9, 0.9, k), y = lerp(0.52, 0.1, k) - Math.sin(k * Math.PI) * 0.27; c.fillRect(x - 0.04, y - 0.1, 0.08, 0.1); } box(c, -0.12, -0.42, 0.3, 0.32, '#a89878', 0.08); poly(c, [[-0.16, -0.42], [0.03, -0.6], [0.22, -0.42]]); c.fillStyle = '#8a3a2a'; c.fill(); },
    dacia(c) { poly(c, [[-1, 0.8], [-0.35, -0.5], [0.05, 0.1], [0.45, -0.3], [1, 0.8]]); fillV(c, '#6a8a6a', -0.5, -0.5, 0.6, 0.8, 0.15, 0.25); c.fillStyle = '#d8ccb0'; c.fillRect(-0.62, -0.18, 0.55, 0.22); c.fillStyle = '#b8ab90'; for (let i = 0; i < 4; i++) c.fillRect(-0.6 + i * 0.15, -0.26, 0.08, 0.08); c.strokeStyle = 'rgba(80,70,50,0.6)'; c.lineWidth = 0.03; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(-0.62, -0.1 + i * 0.07); c.lineTo(-0.07, -0.1 + i * 0.07); } c.stroke(); },
    aqueduct(c) { c.beginPath(); c.rect(-0.95, -0.6, 1.9, 1.35); for (let i = 0; i < 4; i++) { const x = -0.72 + i * 0.48; c.moveTo(x + 0.17, 0.75); c.lineTo(x + 0.17, 0.2); c.arc(x, 0.2, 0.17, 0, Math.PI, true); c.lineTo(x - 0.17, 0.75); } for (let i = 0; i < 6; i++) { const x = -0.8 + i * 0.32; c.moveTo(x + 0.1, -0.15); c.lineTo(x + 0.1, -0.3); c.arc(x, -0.3, 0.1, 0, Math.PI, true); c.lineTo(x - 0.1, -0.15); } c.fillStyle = '#d6b88c'; c.fill('evenodd'); c.strokeStyle = 'rgba(90,60,30,0.5)'; c.lineWidth = 0.03; c.stroke(); c.fillStyle = '#5a9ad0'; c.fillRect(-0.95, -0.68, 1.9, 0.08); },
    column(c) { c.fillStyle = '#d6ccb4'; c.fillRect(-0.4, 0.62, 0.8, 0.2); c.fillRect(-0.3, -0.78, 0.6, 0.1); c.beginPath(); c.rect(-0.2, -0.7, 0.4, 1.32); fillV(c, '#efe6d0', -0.2, 0, 0.2, 0, 0.1, 0.3); c.save(); c.clip(); c.strokeStyle = 'rgba(120,100,70,0.6)'; c.lineWidth = 0.035; c.beginPath(); for (let i = -8; i < 10; i++) { c.moveTo(-0.25, i * 0.16); c.lineTo(0.25, i * 0.16 - 0.12); } c.stroke(); c.restore(); c.fillStyle = '#8a7a60'; c.beginPath(); c.arc(0, -0.86, 0.09, 0, 7); c.fill(); c.fillRect(-0.04, -0.82, 0.08, 0.06); },
    scroll(c) { c.beginPath(); c.rect(-0.55, -0.5, 1.1, 1.0); fillV(c, '#f0e2be', -0.5, -0.5, 0.5, 0.5, 0.1, 0.18); c.strokeStyle = 'rgba(140,110,60,0.6)'; c.lineWidth = 0.035; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(-0.4, -0.3 + i * 0.16); c.lineTo(0.38 - (i % 2) * 0.15, -0.3 + i * 0.16); } c.stroke(); for (const y of [-0.55, 0.55]) { c.beginPath(); Art.roundRectPath(c, -0.72, y - 0.12, 1.44, 0.24, 0.12); fillV(c, '#d8c08a', 0, y - 0.12, 0, y + 0.12, 0.2, 0.3); c.fillStyle = '#7a5230'; c.beginPath(); c.arc(-0.76, y, 0.08, 0, 7); c.arc(0.76, y, 0.08, 0, 7); c.fill(); } },
    castle(c) { const st = '#b8b0a0'; c.beginPath(); c.rect(-0.55, -0.15, 1.1, 0.9); fillV(c, st, -0.5, 0, 0.5, 0, 0.1, 0.2); for (const x of [-0.78, 0.48]) { c.beginPath(); c.rect(x, -0.5, 0.3, 1.25); fillV(c, st, x, 0, x + 0.3, 0, 0.15, 0.25); poly(c, [[x - 0.05, -0.5], [x + 0.15, -0.88], [x + 0.35, -0.5]]); c.fillStyle = '#4a5a8a'; c.fill(); } c.fillStyle = st; for (let i = 0; i < 5; i++) c.fillRect(-0.5 + i * 0.22, -0.25, 0.12, 0.1); c.beginPath(); c.moveTo(-0.15, 0.75); c.lineTo(-0.15, 0.4); c.arc(0, 0.4, 0.15, Math.PI, 0); c.lineTo(0.15, 0.75); c.fillStyle = '#4a3626'; c.fill(); c.strokeStyle = '#6a3a2a'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(0.63, -0.88); c.lineTo(0.63, -1.0); c.stroke(); c.fillStyle = '#c0392b'; poly(c, [[0.63, -1.0], [0.8, -0.95], [0.63, -0.9]]); c.fill(); },
    book(c) { for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -0.45); c.quadraticCurveTo(sd * 0.4, -0.62, sd * 0.85, -0.5); c.lineTo(sd * 0.85, 0.5); c.quadraticCurveTo(sd * 0.4, 0.38, 0, 0.55); c.closePath(); fillV(c, '#f6eedc', 0, -0.5, sd * 0.8, 0.5, 0.05, 0.15); edge(c, 'rgba(100,80,50,0.6)', 0.035); c.strokeStyle = 'rgba(60,50,40,0.55)'; c.lineWidth = 0.035; c.beginPath(); for (let i = 0; i < 5; i++) { const y = -0.28 + i * 0.15; c.moveTo(sd * 0.15, y); c.quadraticCurveTo(sd * 0.4, y - 0.08, sd * 0.7, y - 0.03); } c.stroke(); } c.fillStyle = '#7a2a22'; c.beginPath(); c.moveTo(-0.9, 0.52); c.quadraticCurveTo(0, 0.42, 0.9, 0.52); c.lineTo(0.9, 0.62); c.quadraticCurveTo(0, 0.52, -0.9, 0.62); c.fill(); },
    ship(c) { c.beginPath(); c.moveTo(-0.85, 0.2); c.lineTo(0.9, 0.15); c.quadraticCurveTo(0.6, 0.55, 0.4, 0.58); c.lineTo(-0.55, 0.58); c.quadraticCurveTo(-0.8, 0.45, -0.85, 0.2); fillV(c, '#7a4a28', 0, 0.15, 0, 0.6, 0.15, 0.25); c.strokeStyle = '#5a3a20'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.3, 0.2); c.lineTo(-0.3, -0.85); c.moveTo(0.3, 0.2); c.lineTo(0.3, -0.6); c.stroke(); for (const [x, top, h, w] of [[-0.3, -0.8, 0.85, 0.36], [0.3, -0.55, 0.62, 0.3]]) { c.beginPath(); c.moveTo(x - w, top); c.quadraticCurveTo(x, top + 0.08, x + w, top); c.quadraticCurveTo(x + w + 0.1, top + h * 0.5, x + w, top + h); c.lineTo(x - w, top + h); c.quadraticCurveTo(x - w + 0.08, top + h * 0.5, x - w, top); fillV(c, '#f2ead6', x - w, 0, x + w, 0, 0.05, 0.18); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x, top + h * 0.5, w * 0.25, 0, 7); c.fill(); c.strokeStyle = '#c0392b'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x, top + h * 0.3); c.lineTo(x, top + h * 0.7); c.moveTo(x - w * 0.2, top + h * 0.5); c.lineTo(x + w * 0.2, top + h * 0.5); c.stroke(); } c.fillStyle = '#4a8ac0'; c.fillRect(-1, 0.6, 2, 0.3); },
    telescope(c) { c.strokeStyle = '#5a4030'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(0, 0.0); c.lineTo(-0.45, 0.85); c.moveTo(0, 0.0); c.lineTo(0.45, 0.85); c.moveTo(0, 0); c.lineTo(0, 0.85); c.stroke(); c.save(); c.rotate(-0.55); c.beginPath(); c.moveTo(-0.7, -0.1); c.lineTo(0.75, -0.17); c.lineTo(0.75, 0.17); c.lineTo(-0.7, 0.1); c.closePath(); fillV(c, '#b08a3a', 0, -0.17, 0, 0.17, 0.35, 0.3); edge(c, 'rgba(80,50,10,0.6)', 0.03); c.fillStyle = '#6a4a22'; c.fillRect(0.2, -0.16, 0.08, 0.32); c.restore(); c.fillStyle = '#f2d24a'; for (const [x, y, r] of [[0.6, -0.75, 0.1], [-0.55, -0.5, 0.06]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); } },
    factory(c) { c.fillStyle = 'rgba(140,140,140,0.5)'; c.beginPath(); c.arc(0.5, -0.82, 0.16, 0, 7); c.arc(0.68, -0.95, 0.12, 0, 7); c.fill(); c.beginPath(); c.rect(0.38, -0.7, 0.2, 1.0); fillV(c, '#9a4a32', 0.38, 0, 0.58, 0, 0.15, 0.25); c.beginPath(); c.moveTo(-0.9, 0.75); c.lineTo(-0.9, 0.0); c.lineTo(-0.55, -0.25); c.lineTo(-0.55, 0.0); c.lineTo(-0.2, -0.25); c.lineTo(-0.2, 0.0); c.lineTo(0.15, -0.25); c.lineTo(0.15, 0.0); c.lineTo(0.85, 0.0); c.lineTo(0.85, 0.75); c.closePath(); fillV(c, '#a85a3c', -0.9, -0.2, 0.9, 0.75, 0.15, 0.25); edge(c, 'rgba(70,30,15,0.5)', 0.03); c.fillStyle = '#f2d27a'; for (let i = 0; i < 4; i++) c.fillRect(-0.75 + i * 0.42, 0.2, 0.2, 0.22); },
    phone(c) { c.beginPath(); c.moveTo(-0.7, 0.75); c.lineTo(-0.55, 0.05); c.lineTo(0.55, 0.05); c.lineTo(0.7, 0.75); c.closePath(); fillV(c, '#2a2a2e', 0, 0, 0, 0.75, 0.25, 0.2); c.beginPath(); c.arc(0, 0.42, 0.25, 0, 7); c.fillStyle = '#e8e2d2'; c.fill(); c.fillStyle = '#2a2a2e'; for (let i = 0; i < 8; i++) { const a = i * 0.7 + 0.5; c.beginPath(); c.arc(Math.cos(a) * 0.16, 0.42 + Math.sin(a) * 0.16, 0.04, 0, 7); c.fill(); } c.beginPath(); c.moveTo(-0.75, -0.25); c.quadraticCurveTo(0, -0.55, 0.75, -0.25); c.lineTo(0.62, -0.05); c.quadraticCurveTo(0, -0.3, -0.62, -0.05); c.closePath(); fillV(c, '#3a3a40', 0, -0.5, 0, 0, 0.3, 0.2); c.beginPath(); c.ellipse(-0.68, -0.15, 0.17, 0.12, 0.3, 0, 7); c.ellipse(0.68, -0.15, 0.17, 0.12, -0.3, 0, 7); c.fill(); },
    plane(c) { c.fillStyle = '#c0a060'; c.fillRect(-0.85, -0.42, 1.5, 0.12); c.fillRect(-0.85, 0.12, 1.5, 0.12); c.strokeStyle = '#6a5030'; c.lineWidth = 0.035; c.beginPath(); for (const x of [-0.7, -0.2, 0.4]) { c.moveTo(x, -0.3); c.lineTo(x, 0.12); } c.stroke(); c.beginPath(); c.moveTo(-0.95, -0.05); c.quadraticCurveTo(0.2, -0.2, 0.85, -0.05); c.quadraticCurveTo(0.2, 0.1, -0.95, -0.05); fillV(c, '#d8c08a', 0, -0.15, 0, 0.08, 0.2, 0.3); c.fillStyle = '#6a5030'; c.fillRect(0.82, -0.32, 0.05, 0.55); },
    pill(c) { c.save(); c.rotate(-0.7); c.beginPath(); c.moveTo(0, -0.3); c.lineTo(-0.5, -0.3); c.arc(-0.5, 0, 0.3, -Math.PI / 2, Math.PI / 2, true); c.lineTo(0, 0.3); c.closePath(); fillV(c, '#e8e2d8', 0, -0.3, 0, 0.3, 0.2, 0.25); c.beginPath(); c.moveTo(0, -0.3); c.lineTo(0.5, -0.3); c.arc(0.5, 0, 0.3, -Math.PI / 2, Math.PI / 2); c.lineTo(0, 0.3); c.closePath(); fillV(c, '#d8503a', 0, -0.3, 0, 0.3, 0.25, 0.25); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(-0.6, -0.2, 1.1, 0.06); c.restore(); },
    moon(c) { c.beginPath(); c.arc(0, 0.1, 0.72, 0, 7); fillV(c, '#c8c8c4', -0.6, -0.6, 0.6, 0.8, 0.2, 0.35); c.fillStyle = 'rgba(90,90,90,0.35)'; for (const [x, y, r] of [[-0.3, -0.1, 0.16], [0.25, 0.3, 0.12], [0.1, -0.3, 0.08], [-0.15, 0.45, 0.09]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = '#ddd'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(0.42, -0.35); c.lineTo(0.42, -0.95); c.stroke(); c.fillStyle = '#fff'; c.fillRect(0.42, -0.95, 0.32, 0.2); c.fillStyle = '#3a5aa8'; c.fillRect(0.42, -0.95, 0.12, 0.1); c.fillStyle = '#c0392b'; for (let i = 0; i < 3; i++) c.fillRect(0.42, -0.9 + i * 0.05, 0.32, 0.02); },
    web(c) { c.beginPath(); c.arc(0, 0, 0.78, 0, 7); fillV(c, '#3a8ad0', -0.6, -0.6, 0.6, 0.6, 0.2, 0.3); c.save(); c.clip(); c.fillStyle = '#5aa04a'; c.beginPath(); Art.smoothPath(c, [[-0.6, -0.3], [-0.2, -0.5], [0.05, -0.2], [-0.15, 0.2], [-0.45, 0.35], [-0.7, 0.05]], true); c.fill(); c.beginPath(); Art.smoothPath(c, [[0.2, -0.1], [0.6, -0.3], [0.75, 0.1], [0.45, 0.6], [0.2, 0.3]], true); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 0.03; c.beginPath(); c.ellipse(0, 0, 0.35, 0.78, 0, 0, 7); c.moveTo(-0.78, 0); c.lineTo(0.78, 0); c.stroke(); const N = [[-0.5, -0.45], [0.55, -0.35], [0.45, 0.5], [-0.4, 0.45], [0.05, -0.05]]; c.strokeStyle = '#ffd24a'; c.lineWidth = 0.05; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(N[4][0], N[4][1]); c.lineTo(N[i][0], N[i][1]); } c.stroke(); c.fillStyle = '#ffd24a'; for (const [x, y] of N) { c.beginPath(); c.arc(x, y, 0.09, 0, 7); c.fill(); } },
    smartphone(c) { c.beginPath(); Art.roundRectPath(c, -0.45, -0.85, 0.9, 1.7, 0.15); fillV(c, '#2a2c34', -0.45, 0, 0.45, 0, 0.2, 0.2); c.beginPath(); Art.roundRectPath(c, -0.37, -0.72, 0.74, 1.44, 0.06); const g = c.createLinearGradient(0, -0.72, 0, 0.72); g.addColorStop(0, '#4a7ad8'); g.addColorStop(1, '#7a4ac8'); c.fillStyle = g; c.fill(); const cols = ['#f2c44a', '#4ad08a', '#e8604a', '#ffffff']; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { c.fillStyle = cols[(r * 3 + k) % 4]; c.beginPath(); Art.roundRectPath(c, -0.3 + k * 0.22, -0.55 + r * 0.26, 0.15, 0.15, 0.04); c.fill(); } },
    ai(c) { c.beginPath(); Art.roundRectPath(c, -0.6, -0.5, 1.2, 1.05, 0.25); fillV(c, '#b8c4d4', -0.6, -0.5, 0.6, 0.55, 0.25, 0.3); edge(c, 'rgba(50,60,80,0.6)', 0.04); c.beginPath(); Art.roundRectPath(c, -0.45, -0.3, 0.9, 0.5, 0.15); c.fillStyle = '#1e2a3a'; c.fill(); c.fillStyle = '#5ee7ff'; c.beginPath(); c.arc(-0.2, -0.05, 0.09, 0, 7); c.arc(0.2, -0.05, 0.09, 0, 7); c.fill(); c.strokeStyle = '#5a6678'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0, -0.5); c.lineTo(0, -0.78); c.stroke(); c.fillStyle = '#e8604a'; c.beginPath(); c.arc(0, -0.82, 0.08, 0, 7); c.fill(); c.fillStyle = '#8a96a8'; c.fillRect(-0.72, -0.15, 0.12, 0.3); c.fillRect(0.6, -0.15, 0.12, 0.3); c.strokeStyle = '#5a6678'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(-0.25, 0.37); c.lineTo(0.25, 0.37); c.stroke(); }
  };
  /* medalionul unui reper, randat o singură dată în cache (la rezoluția ecranului) */
  function medal(ic, r, on, dpr) {
    const px = Math.round((r + 3) * 2 * dpr);
    return Art.cached('civ_' + ic + '_' + (on ? 1 : 0) + '_' + px + '_' + (Art.REAL ? Art.obN || 0 : ''), px, px, (c, w) => {
      const R = r * dpr, n = Object.keys(ICON).indexOf(ic), bg = ['#ffd98a', '#a9dcd2', '#f8b8a0', '#bcd3f2', '#f6c3d2', '#cfe0a0'][n % 6]; c.translate(w / 2, w / 2);
      if (Art.REAL && Art.obImg && Art.obImg('med_' + ic)) {
        c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.clip(); Art.ob(c, 'med_' + ic, 0, 0, R * 2.02, 0, { ay: 0.5 }); if (ic === 'fire' && Art.foc) Art.foc(c, R * 0.02, R * 0.62, R * 0.9, 1.3);
        const g = c.createRadialGradient(0, 0, R * 0.7, 0, 0, R); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,5,0.35)'); c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R); c.restore();
        c.beginPath(); c.arc(0, 0, R, 0, 7); c.lineWidth = Math.max(1.6, (on ? 3.4 : 2) * dpr); c.strokeStyle = on ? '#ff6a45' : '#f3e6c4'; c.stroke(); return;
      }
      c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = bg; c.fill(); Art.grainFill(c, -R, -R, R, R, { dark: 0.18, light: 0.3 });
      c.lineWidth = Math.max(1.4, (on ? 3 : 1.8) * dpr); c.strokeStyle = on ? '#e8553c' : INK; c.stroke();
      c.save(); c.beginPath(); c.arc(0, 0, R - 1, 0, 7); c.clip(); c.scale(R * 0.68, R * 0.68); c.lineJoin = 'round'; ICON[ic](c); c.restore();
    });
  }

  /* ================= dioramele epocilor (coordonate locale 0..W, 0..H; k = scara) ================= */
  const SCENES = [
    { from: -42000, name: 'Oamenii cavernelor', draw(c, W, H, k, t, gy, cx) {
      /* afară: cer de seară, dealuri și un mamut, văzute prin gura peșterii */
      sky(c, W, H, 'dusk'); hills(c, W, gy - 34 * k, 20 * k, '#8a7a8a', 3); hills(c, W, gy - 8 * k, 10 * k, '#7a8a5a', 6); ground(c, W, H, gy, '#8a8a5a', '#5a5a3a');
      if (window.Creatures) window.Creatures.draw('elephant', c, cx + 120 * k + Math.sin(t * 0.15) * 10 * k, gy - 4 * k, 34 * k, t * 0.4, { v: 'mammoth', face: -1 });
      tree(c, cx + 165 * k, gy, 46 * k, '#4a6a4a', 'pine'); tree(c, cx + 60 * k, gy - 2 * k, 30 * k, '#4a6a4a', 'pine');
      /* peretele de stâncă cu gura peșterii (în dreapta) */
      c.beginPath(); c.rect(0, 0, W, H); c.moveTo(cx + 210 * k, gy + 30 * k); c.bezierCurveTo(cx + 210 * k, gy - 110 * k, cx + 40 * k, gy - 120 * k, cx + 30 * k, gy + 30 * k); c.closePath();
      const rg = c.createLinearGradient(0, 0, W * 0.7, H); rg.addColorStop(0, '#4a3424'); rg.addColorStop(0.6, '#6a4a32'); rg.addColorStop(1, '#3a281a'); c.fillStyle = rg; c.fill('evenodd');
      c.fillStyle = 'rgba(30,18,10,0.35)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse((i * 97) % (cx + 20 * k), (i * 53) % (gy - 10 * k), 18 * k, 8 * k, 0.4, 0, 7); c.fill(); }
      /* picturile de pe perete: bizon, cai, mâini */
      const ox = cx - 150 * k, oy = gy - 85 * k, P = (x, y) => [ox + x * k, oy + y * k];
      c.fillStyle = 'rgba(170,50,25,0.85)'; c.beginPath(); const b = [[0, 20], [8, 4], [30, 0], [52, 6], [60, 18], [56, 24], [54, 36], [50, 36], [48, 26], [16, 26], [14, 38], [10, 38], [8, 26], [2, 24]]; b.forEach((q, i) => { const p2 = P(q[0], q[1]); i ? c.lineTo(p2[0], p2[1]) : c.moveTo(p2[0], p2[1]); }); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(40,20,10,0.8)'; c.lineWidth = 1.4 * k; c.beginPath(); const h1 = P(62, 16), h2 = P(68, 8); c.moveTo(h1[0], h1[1]); c.lineTo(h2[0], h2[1]); c.stroke();
      for (const [hx, hy, sc] of [[80, -10, 0.8], [104, -4, 0.7]]) { c.strokeStyle = 'rgba(30,20,12,0.85)'; c.lineWidth = 2 * k; c.beginPath(); const a = P(hx, hy); c.moveTo(a[0], a[1] + 14 * k * sc); c.quadraticCurveTo(a[0] + 10 * k * sc, a[1], a[0] + 22 * k * sc, a[1] + 4 * k * sc); c.quadraticCurveTo(a[0] + 28 * k * sc, a[1] + 8 * k * sc, a[0] + 26 * k * sc, a[1] + 16 * k * sc); c.moveTo(a[0] + 6 * k * sc, a[1] + 8 * k * sc); c.lineTo(a[0] + 4 * k * sc, a[1] + 22 * k * sc); c.moveTo(a[0] + 20 * k * sc, a[1] + 8 * k * sc); c.lineTo(a[0] + 22 * k * sc, a[1] + 22 * k * sc); c.stroke(); }
      for (const [hx, hy] of [[-14, 46], [124, 38]]) { const a = P(hx, hy); c.fillStyle = 'rgba(160,60,30,0.55)'; c.beginPath(); c.ellipse(a[0], a[1], 7 * k, 9 * k, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(80,50,30,0.9)'; c.beginPath(); c.ellipse(a[0], a[1] + 2 * k, 3 * k, 4 * k, 0, 0, 7); c.fill(); for (let f = 0; f < 5; f++) { c.save(); c.translate(a[0], a[1]); c.rotate(-1.1 + f * 0.5); c.fillRect(-1 * k, -10 * k, 2 * k, 6 * k); c.restore(); } }
      /* podeaua peșterii, oase, unelte de piatră */
      c.fillStyle = '#3a281a'; c.fillRect(0, gy + 2 * k, cx + 40 * k, H); c.fillStyle = '#e8dcc0'; for (const [dx, a] of [[-120, 0.3], [-100, -0.4], [-30, 0.1]]) { c.save(); c.translate(cx + dx * k, gy + 14 * k); c.rotate(a); c.fillRect(-8 * k, -1.2 * k, 16 * k, 2.4 * k); c.beginPath(); c.arc(-8 * k, 0, 2.2 * k, 0, 7); c.arc(8 * k, 0, 2.2 * k, 0, 7); c.fill(); c.restore(); }
      c.fillStyle = '#5a5a5a'; for (const dx of [-60, -54]) { c.beginPath(); c.moveTo(cx + dx * k, gy + 18 * k); c.lineTo(cx + (dx + 4) * k, gy + 8 * k); c.lineTo(cx + (dx + 7) * k, gy + 18 * k); c.fill(); }
      /* focul, cu lumina lui pe pereți */
      const fx = cx - 40 * k, fy = gy + 10 * k, fl = 1 + Math.sin(t * 9) * 0.08 + Math.sin(t * 13) * 0.05;
      c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createRadialGradient(fx, fy - 10 * k, 4 * k, fx, fy - 10 * k, 150 * k * fl); lg.addColorStop(0, 'rgba(255,170,70,0.55)'); lg.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = lg; c.fillRect(0, 0, W, H); c.restore();
      c.fillStyle = '#6a6a6a'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(fx + (-9 + i * 3) * k, fy + 3 * k, 3 * k, 2 * k, 0, 0, 7); c.fill(); }
      flame(c, fx, fy + 2 * k, 9 * k * fl, t);
      /* oamenii, în haine din blană: unul pictează, doi stau la foc */
      person(c, cx - 132 * k, gy + 16 * k, 27 * k, '#8a6a44', '#a87a58', t, 1); person(c, fx - 26 * k, gy + 16 * k, 25 * k, '#7a5a3a', '#9a6a48', t, 0); person(c, fx + 26 * k, gy + 17 * k, 21 * k, '#9a7a50', '#b0805a', t, 3);
    } },
    { from: -14000, name: 'Tabără de vânători', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'dusk'); hills(c, W, gy - 40 * k, 22 * k, '#a8907a', 1); hills(c, W, gy - 12 * k, 12 * k, '#8a8a5a', 4);
      ground(c, W, H, gy, '#9a9a5a', '#6a6a3a');
      for (const [dx, s] of [[-150, 1], [-200, 0.7], [170, 0.9], [215, 0.7]]) tree(c, cx + dx * k, gy + 2 * k, 52 * k * s, '#4a6a4a', 'pine');
      for (const [dx, s] of [[-70, 1], [55, 0.85]]) {   /* corturi din piei pe pari */
        const x = cx + dx * k, w = 34 * k * s, h = 46 * k * s;
        poly(c, [[x - w, gy + 2 * k], [x, gy - h], [x + w, gy + 2 * k]]); fillV(c, '#b08a5e', x - w, 0, x + w, 0, 0.15, 0.3); edge(c, 'rgba(60,40,20,0.5)');
        c.strokeStyle = 'rgba(80,55,30,0.55)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(x - w + i * w * 0.5, gy); c.lineTo(x, gy - h); } c.stroke();
        poly(c, [[x - w * 0.22, gy + 2 * k], [x, gy - h * 0.45], [x + w * 0.22, gy + 2 * k]]); c.fillStyle = '#3a2818'; c.fill();
        c.strokeStyle = '#5a3a20'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(x - 6 * k * s, gy - h - 8 * k * s); c.lineTo(x + 3 * k, gy - h + 5 * k); c.moveTo(x + 6 * k * s, gy - h - 8 * k * s); c.lineTo(x - 3 * k, gy - h + 5 * k); c.stroke();
      }
      c.fillStyle = '#6a6a6a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(cx + (-6 + i * 2.6) * k * 1.3, gy + 10 * k, 3 * k, 2 * k, 0, 0, 7); c.fill(); }
      flame(c, cx, gy + 9 * k, 6 * k, t);
      person(c, cx - 24 * k, gy + 14 * k, 26 * k, '#8a6a44', '#a87a58', t, 0); person(c, cx + 25 * k, gy + 15 * k, 24 * k, '#7a5a3a', '#9a6a48', t, 2);
    } },
    { from: -9700, name: 'Göbekli Tepe', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); hills(c, W, gy - 30 * k, 18 * k, '#c8b088', 2);
      ground(c, W, H, gy, '#c8a870', '#9a7a48');
      c.beginPath(); c.ellipse(cx, gy + 8 * k, 140 * k, 26 * k, 0, 0, 7); c.fillStyle = '#b89a68'; c.fill();
      c.beginPath(); c.ellipse(cx, gy + 10 * k, 120 * k, 20 * k, 0, 0, 7); c.fillStyle = '#a88a5a'; c.fill();
      const P = [[-100, 0.75, 4], [-62, 0.9, 0], [-20, 1, -2], [24, 1, -2], [66, 0.9, 0], [104, 0.75, 4]];
      for (const [dx, s, dy] of P) {   /* stâlpi în formă de T, cu animale sculptate */
        const x = cx + dx * k, y = gy + (dy + 6) * k, h = 62 * k * s, w = 11 * k * s;
        c.beginPath(); c.rect(x - w / 2, y - h, w, h); fillV(c, '#d8c49c', x - w / 2, 0, x + w / 2, 0, 0.12, 0.3); edge(c, 'rgba(90,70,40,0.5)');
        c.beginPath(); c.rect(x - w * 1.5, y - h - 10 * k * s, w * 3, 11 * k * s); fillV(c, '#e0ceaa', 0, y - h - 10 * k * s, 0, y - h, 0.1, 0.25); edge(c, 'rgba(90,70,40,0.5)');
        c.strokeStyle = 'rgba(110,85,50,0.7)'; c.lineWidth = 1.2 * k; c.beginPath(); c.moveTo(x - w * 0.3, y - h * 0.55); c.quadraticCurveTo(x, y - h * 0.65, x + w * 0.3, y - h * 0.55); c.lineTo(x + w * 0.2, y - h * 0.45); c.moveTo(x - w * 0.2, y - h * 0.55); c.lineTo(x - w * 0.25, y - h * 0.42); c.stroke();
      }
      person(c, cx - 140 * k, gy + 16 * k, 26 * k, '#8a6a44', '#a87a58', t, 1); person(c, cx + 140 * k, gy + 16 * k, 26 * k, '#7a5a3a', '#9a6a48', t, 3);
    } },
    { from: -9000, name: 'Sat de agricultori', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); hills(c, W, gy - 34 * k, 18 * k, '#9ab08a', 3); hills(c, W, gy - 10 * k, 8 * k, '#8aa86a', 6);
      ground(c, W, H, gy, '#9ab05a', '#6a8a3a');
      /* lan de grâu care se leagănă */
      const fx0 = cx + 20 * k, fx1 = Math.min(W - 10 * k, cx + 220 * k);
      c.fillStyle = '#c8a446'; c.fillRect(fx0, gy - 2 * k, fx1 - fx0, H - gy);
      c.strokeStyle = '#a88430'; c.lineWidth = 1.1 * k; c.beginPath();
      for (let r = 0; r < 5; r++) for (let x = fx0 + 3 * k; x < fx1; x += 6 * k) { const y = gy + r * 9 * k + 4 * k, sw = Math.sin(t * 1.3 + x * 0.05 + r) * 2 * k; c.moveTo(x, y + 6 * k); c.quadraticCurveTo(x + sw * 0.5, y, x + sw, y - 7 * k); }
      c.stroke(); c.fillStyle = '#e8c45a'; for (let r = 0; r < 5; r++) for (let x = fx0 + 3 * k; x < fx1; x += 6 * k) { const y = gy + r * 9 * k + 4 * k, sw = Math.sin(t * 1.3 + x * 0.05 + r) * 2 * k; c.beginPath(); c.ellipse(x + sw, y - 9 * k, 1.4 * k, 3 * k, sw * 0.05, 0, 7); c.fill(); }
      for (const [dx, s] of [[-140, 0.8], [-80, 1], [-25, 0.85]]) {  /* case rotunde cu acoperiș de stuf */
        const x = cx + dx * k, w = 26 * k * s, h = 22 * k * s;
        c.beginPath(); c.rect(x - w, gy - h, w * 2, h + 2 * k); fillV(c, '#c8a070', x - w, 0, x + w, 0, 0.12, 0.25); edge(c, 'rgba(80,55,30,0.5)');
        c.beginPath(); c.moveTo(x - w * 1.25, gy - h + 2 * k); c.quadraticCurveTo(x - w * 0.6, gy - h - h * 0.9, x, gy - h - h * 1.25); c.quadraticCurveTo(x + w * 0.6, gy - h - h * 0.9, x + w * 1.25, gy - h + 2 * k); c.closePath(); fillV(c, '#c0984a', x - w, gy - h * 2, x + w, gy - h, 0.2, 0.25); edge(c, 'rgba(90,60,20,0.5)');
        c.strokeStyle = 'rgba(120,85,30,0.6)'; c.lineWidth = 0.8 * k; c.beginPath(); for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; c.moveTo(lerp(x - w * 1.1, x + w * 1.1, u), gy - h); c.lineTo(lerp(x - w * 0.3, x + w * 0.3, u), gy - h - h * 1.0); } c.stroke();
        c.beginPath(); c.moveTo(x - 5 * k * s, gy + 2 * k); c.lineTo(x - 5 * k * s, gy - h * 0.6); c.quadraticCurveTo(x, gy - h * 0.8, x + 5 * k * s, gy - h * 0.6); c.lineTo(x + 5 * k * s, gy + 2 * k); c.fillStyle = '#4a3220'; c.fill();
      }
      for (const [dx, ph] of [[-190, 0], [-170, 2]]) { const x = cx + dx * k, y = gy + 18 * k, b = Math.sin(t * 0.8 + ph) * k; /* oi */
        c.fillStyle = '#f2ece0'; c.beginPath(); c.ellipse(x, y - 8 * k + b, 10 * k, 6.5 * k, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,110,90,0.5)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = '#3a3026'; c.beginPath(); c.ellipse(x + 10 * k, y - 10 * k + b, 3.5 * k, 2.6 * k, 0.4, 0, 7); c.fill(); c.fillRect(x - 6 * k, y - 3 * k, 1.6 * k, 4 * k); c.fillRect(x + 5 * k, y - 3 * k, 1.6 * k, 4 * k); }
      person(c, cx + 5 * k, gy + 20 * k, 26 * k, '#a8784a', '#b88a62', t, 1);
    } },
    { from: -7200, name: 'Sat mare (Çatalhöyük, Cucuteni)', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); hills(c, W, gy - 30 * k, 16 * k, '#a8b08a', 5);
      ground(c, W, H, gy, '#b8a066', '#8a7040');
      const B = [[-150, 30, 34], [-112, 22, 46], [-70, 34, 36], [-30, 26, 52], [12, 30, 40], [50, 22, 48], [88, 32, 34], [126, 26, 42], [164, 30, 30]];
      for (const [dx, w, h] of B) {   /* case de chirpici lipite, cu intrare pe acoperiș */
        const x = cx + dx * k, ww = w * k, hh = h * k;
        box(c, x - ww / 2, gy - hh, ww, hh + 2 * k, '#d6b486', 6 * k);
        c.fillStyle = S('#d6b486', 0.12); poly(c, [[x - ww / 2, gy - hh], [x - ww / 2 + 6 * k, gy - hh - 3 * k], [x + ww / 2 + 6 * k, gy - hh - 3 * k], [x + ww / 2, gy - hh]]); c.fill();
        c.fillStyle = '#4a3420'; c.fillRect(x - 4 * k, gy - hh - 2.5 * k, 8 * k, 2.4 * k);
      }
      const lx = cx - 30 * k, ly = gy - 52 * k; c.strokeStyle = '#6a4a2a'; c.lineWidth = 1.4 * k; c.beginPath(); c.moveTo(lx - 3 * k, ly - 3 * k); c.lineTo(lx - 2 * k, ly - 20 * k); c.moveTo(lx + 3 * k, ly - 3 * k); c.lineTo(lx + 4 * k, ly - 20 * k); for (let i = 0; i < 4; i++) { c.moveTo(lx - 2.6 * k, ly - 6 * k - i * 4 * k); c.lineTo(lx + 3.4 * k, ly - 6 * k - i * 4 * k); } c.stroke();
      /* vas Cucuteni în prim-plan */
      c.save(); c.translate(cx + 120 * k, gy + 26 * k); c.scale(16 * k, 16 * k); ICON.pot(c); c.restore();
      person(c, cx - 175 * k, gy + 22 * k, 26 * k, '#9a6a3a', '#b88a62', t, 0); person(c, cx + 80 * k, gy + 24 * k, 24 * k, '#7a8a5a', '#a87a58', t, 2);
    } },
    { from: -3600, name: 'Sumer: zigurat și scriere', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); ground(c, W, H, gy, '#d8b878', '#a88850');
      c.fillStyle = '#5a9ad0'; c.beginPath(); c.moveTo(0, gy + 30 * k); c.quadraticCurveTo(W * 0.5, gy + 20 * k, W, gy + 34 * k); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      const L = [[150, 26], [112, 22], [76, 20]]; let y = gy;
      for (const [w, h] of L) { c.beginPath(); c.rect(cx - w * k / 2, y - h * k, w * k, h * k); fillV(c, '#c89a62', cx - w * k / 2, 0, cx + w * k / 2, 0, 0.15, 0.3); edge(c, 'rgba(90,60,30,0.5)'); c.strokeStyle = 'rgba(110,75,40,0.35)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(cx - w * k / 2, y - h * k * i / 4); c.lineTo(cx + w * k / 2, y - h * k * i / 4); } c.stroke(); y -= h * k; }
      c.beginPath(); c.rect(cx - 16 * k, y - 16 * k, 32 * k, 16 * k); fillV(c, '#3a6ab0', cx - 16 * k, 0, cx + 16 * k, 0, 0.2, 0.3); edge(c);
      poly(c, [[cx - 10 * k, gy], [cx - 4 * k, gy - 68 * k], [cx + 4 * k, gy - 68 * k], [cx + 10 * k, gy]]); c.fillStyle = '#b08858'; c.fill();
      /* car cu roți pline */
      const wx = cx - 150 * k + ((t * 6 * k) % (40 * k)), wy = gy + 16 * k;
      c.beginPath(); c.rect(wx - 22 * k, wy - 22 * k, 34 * k, 12 * k); fillV(c, '#8a6038', 0, wy - 22 * k, 0, wy - 10 * k); edge(c);
      for (const dx of [-14, 6]) { c.save(); c.translate(wx + dx * k, wy - 6 * k); c.rotate(t * 1.2); c.scale(8 * k, 8 * k); ICON.wheel(c); c.restore(); }
      c.fillStyle = '#8a7a6a'; c.beginPath(); c.ellipse(wx + 26 * k, wy - 14 * k, 11 * k, 7 * k, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(wx + 37 * k, wy - 20 * k, 4.5 * k, 3.5 * k, 0.5, 0, 7); c.fill(); c.fillRect(wx + 18 * k, wy - 9 * k, 2 * k, 8 * k); c.fillRect(wx + 31 * k, wy - 9 * k, 2 * k, 8 * k);
      c.save(); c.translate(cx + 135 * k, gy + 12 * k); c.scale(13 * k, 13 * k); ICON.tablet(c); c.restore();
      person(c, cx + 105 * k, gy + 24 * k, 26 * k, '#e8e0c8', '#a87a58', t, 1);
      tree(c, cx + 190 * k, gy + 2 * k, 50 * k, '#4a8a3a', 'palm'); tree(c, cx - 200 * k, gy + 2 * k, 44 * k, '#4a8a3a', 'palm');
    } },
    { from: -3150, name: 'Egiptul Antic', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); ground(c, W, H, gy, '#e2c07a', '#b89050');
      for (const [dx, s] of [[-90, 1], [10, 0.75], [85, 0.5]]) {    /* piramidele de la Giza */
        const x = cx + dx * k, w = 80 * k * s, h = 92 * k * s;
        poly(c, [[x - w, gy + 2 * k], [x, gy - h], [x + w, gy + 2 * k]]); c.fillStyle = '#e8c890'; c.fill();
        poly(c, [[x, gy - h], [x + w, gy + 2 * k], [x + w * 0.28, gy + 2 * k]]); c.fillStyle = '#b8925a'; c.fill();
        c.strokeStyle = 'rgba(140,105,60,0.35)'; c.lineWidth = 0.8; c.beginPath(); for (let i = 1; i < 9; i++) { const yy = gy - h + h * i / 9, hw = w * i / 9; c.moveTo(x - hw, yy); c.lineTo(x + hw * 0.28, yy); } c.stroke();
        if (s === 1) { poly(c, [[x - w * 0.09, gy - h * 0.91], [x, gy - h], [x + w * 0.09, gy - h * 0.91]]); c.fillStyle = '#f6eede'; c.fill(); }
      }
      c.fillStyle = '#4a90c8'; c.beginPath(); c.moveTo(0, gy + 26 * k); c.quadraticCurveTo(W * 0.5, gy + 16 * k, W, gy + 30 * k); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#6aa84a'; c.fillRect(0, gy + 20 * k, W, 4 * k);
      const bx = cx + 60 * k + Math.sin(t * 0.25) * 30 * k, by = gy + 40 * k + Math.sin(t) * k;      /* barcă de papirus */
      c.beginPath(); c.moveTo(bx - 34 * k, by - 8 * k); c.quadraticCurveTo(bx, by + 6 * k, bx + 34 * k, by - 8 * k); c.quadraticCurveTo(bx, by - 1 * k, bx - 34 * k, by - 8 * k); fillV(c, '#c8a450', 0, by - 8 * k, 0, by + 4 * k); edge(c);
      c.strokeStyle = '#6a4a2a'; c.lineWidth = 1.4 * k; c.beginPath(); c.moveTo(bx, by - 3 * k); c.lineTo(bx, by - 40 * k); c.stroke();
      c.beginPath(); c.moveTo(bx - 1 * k, by - 38 * k); c.lineTo(bx + 18 * k, by - 34 * k); c.lineTo(bx + 16 * k, by - 10 * k); c.lineTo(bx - 1 * k, by - 9 * k); fillV(c, '#f2ead6', bx, 0, bx + 18 * k, 0, 0.05, 0.2);
      tree(c, cx - 190 * k, gy + 18 * k, 54 * k, '#4a8a3a', 'palm'); tree(c, cx - 165 * k, gy + 20 * k, 42 * k, '#3f7a34', 'palm'); tree(c, cx + 195 * k, gy + 18 * k, 48 * k, '#4a8a3a', 'palm');
      person(c, cx - 130 * k, gy + 18 * k, 26 * k, '#f2ead6', '#a8704a', t, 1);
    } },
    { from: -1200, name: 'Grecia antică', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); c.fillStyle = '#3a7ab8'; c.fillRect(0, gy - 26 * k, W, 26 * k);
      hills(c, W, gy - 10 * k, 18 * k, '#a8a878', 7);
      c.beginPath(); c.moveTo(cx - 170 * k, gy + 4 * k); c.quadraticCurveTo(cx - 120 * k, gy - 40 * k, cx - 60 * k, gy - 44 * k); c.lineTo(cx + 90 * k, gy - 44 * k); c.quadraticCurveTo(cx + 150 * k, gy - 40 * k, cx + 190 * k, gy + 4 * k); c.closePath(); fillV(c, '#b8a47a', 0, gy - 44 * k, 0, gy, 0.1, 0.2);
      ground(c, W, H, gy, '#a8a46a', '#7a7a48');
      const tx = cx + 15 * k, ty = gy - 44 * k, tw = 140 * k;     /* templu dorian (ca Parthenonul) */
      c.fillStyle = '#e2d8c0'; c.fillRect(tx - tw / 2 - 6 * k, ty - 8 * k, tw + 12 * k, 8 * k); c.fillStyle = '#d4c8ac'; c.fillRect(tx - tw / 2 - 10 * k, ty - 3 * k, tw + 20 * k, 4 * k);
      const ch = 48 * k; for (let i = 0; i < 8; i++) { const x = tx - tw / 2 + 6 * k + i * (tw - 12 * k) / 7; c.beginPath(); c.moveTo(x - 4.5 * k, ty - 8 * k); c.lineTo(x - 3.8 * k, ty - 8 * k - ch); c.lineTo(x + 3.8 * k, ty - 8 * k - ch); c.lineTo(x + 4.5 * k, ty - 8 * k); fillV(c, '#f4ecda', x - 5 * k, 0, x + 5 * k, 0, 0.1, 0.28); c.strokeStyle = 'rgba(150,135,105,0.6)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x - 1.4 * k, ty - 9 * k); c.lineTo(x - 1.2 * k, ty - 7 * k - ch); c.moveTo(x + 1.4 * k, ty - 9 * k); c.lineTo(x + 1.2 * k, ty - 7 * k - ch); c.stroke(); c.fillStyle = '#e8dcc4'; c.fillRect(x - 6 * k, ty - 11 * k - ch, 12 * k, 3 * k); }
      const ey = ty - 11 * k - ch; c.fillStyle = '#e8dcc4'; c.fillRect(tx - tw / 2 - 4 * k, ey - 9 * k, tw + 8 * k, 9 * k); c.fillStyle = '#d2c6a8'; for (let i = 0; i < 16; i++) c.fillRect(tx - tw / 2 + i * tw / 16, ey - 7 * k, 2 * k, 5 * k);
      poly(c, [[tx - tw / 2 - 6 * k, ey - 9 * k], [tx, ey - 30 * k], [tx + tw / 2 + 6 * k, ey - 9 * k]]); fillV(c, '#efe6d2', 0, ey - 30 * k, 0, ey - 9 * k, 0.1, 0.15); edge(c, 'rgba(120,105,80,0.5)');
      tree(c, cx - 190 * k, gy + 8 * k, 46 * k, '#2f5a32', 'cypress'); tree(c, cx - 176 * k, gy + 10 * k, 36 * k, '#2f5a32', 'cypress'); tree(c, cx + 200 * k, gy + 10 * k, 40 * k, '#6a8a4a');
      person(c, cx - 90 * k, gy + 18 * k, 26 * k, '#f4f0e6', '#c89a72', t, 0); person(c, cx + 120 * k, gy + 20 * k, 25 * k, '#4a6ab0', '#c89a72', t, 2);
    } },
    { from: -100, name: 'Roma: apeduct și drum', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); hills(c, W, gy - 36 * k, 20 * k, '#8aa87a', 8); hills(c, W, gy - 12 * k, 10 * k, '#7a9a5a', 9);
      ground(c, W, H, gy, '#8aa85a', '#5a7a3a');
      const ax0 = 0, ax1 = W, ah = 76 * k, top = gy - ah;   /* apeduct pe două niveluri de arcade */
      c.beginPath(); c.rect(ax0, top, ax1 - ax0, ah + 2 * k);
      const s1 = 34 * k, s2 = 17 * k, off = (cx % s1);
      for (let x = off - s1; x < W + s1; x += s1) { const r = s1 * 0.36; c.moveTo(x + r, gy + 2 * k); c.lineTo(x + r, gy - 24 * k); c.arc(x, gy - 24 * k, r, 0, Math.PI, true); c.lineTo(x - r, gy + 2 * k); }
      for (let x = off - s2; x < W + s2; x += s2) { const r = s2 * 0.34; c.moveTo(x + r, top + 30 * k); c.lineTo(x + r, top + 16 * k); c.arc(x, top + 16 * k, r, 0, Math.PI, true); c.lineTo(x - r, top + 30 * k); }
      const g = c.createLinearGradient(0, top, 0, gy); g.addColorStop(0, '#e2c696'); g.addColorStop(1, '#c8a472'); c.fillStyle = g; c.fill('evenodd'); c.strokeStyle = 'rgba(110,80,45,0.45)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#c09a68'; c.fillRect(0, top + 30 * k, W, 3 * k); c.fillRect(0, top - 4 * k, W, 5 * k); c.fillStyle = '#6aaad8'; c.fillRect(0, top - 6 * k, W, 2 * k);
      c.fillStyle = '#9a9488'; c.beginPath(); c.moveTo(cx - 40 * k, H); c.lineTo(cx - 8 * k, gy + 4 * k); c.lineTo(cx + 8 * k, gy + 4 * k); c.lineTo(cx + 60 * k, H); c.fill();
      c.strokeStyle = 'rgba(70,65,55,0.45)'; c.lineWidth = 0.8; c.beginPath(); for (let i = 1; i < 6; i++) { const y = gy + 4 * k + (H - gy) * i / 6, hw = lerp(8, 50, i / 6) * k; c.moveTo(cx - hw + 5 * k * i / 6, y); c.lineTo(cx + hw + 5 * k * i / 6, y); } c.stroke();
      person(c, cx + 30 * k, gy + 30 * k, 28 * k, '#b03a2a', '#c89a72', t, 0); person(c, cx - 60 * k, gy + 24 * k, 26 * k, '#f2ead8', '#b88a62', t, 2);
      tree(c, cx - 170 * k, gy + 20 * k, 44 * k, '#2f5a32', 'cypress'); tree(c, cx + 160 * k, gy + 22 * k, 50 * k, '#2f5a32', 'cypress');
    } },
    { from: 476, name: 'Evul Mediu: castel', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); hills(c, W, gy - 26 * k, 14 * k, '#8aa07a', 10);
      c.beginPath(); c.moveTo(cx - 190 * k, gy + 4 * k); c.quadraticCurveTo(cx - 60 * k, gy - 30 * k, cx + 10 * k, gy - 32 * k); c.quadraticCurveTo(cx + 110 * k, gy - 28 * k, cx + 210 * k, gy + 4 * k); c.closePath(); fillV(c, '#7a9a5a', 0, gy - 32 * k, 0, gy, 0.12, 0.2);
      ground(c, W, H, gy, '#7a9a4a', '#56762e');
      const st = '#bab2a2', by = gy - 28 * k;
      const wall = (x, y, w, h) => { c.beginPath(); c.rect(x, y, w, h); fillV(c, st, x, 0, x + w, 0, 0.12, 0.25); edge(c, 'rgba(70,65,55,0.5)'); c.fillStyle = st; for (let i = 0; i < w / (8 * k) - 1; i++) { c.fillRect(x + i * 8 * k, y - 4 * k, 5 * k, 4 * k); } };
      wall(cx - 70 * k, by - 34 * k, 140 * k, 36 * k);
      for (const [dx, h, w] of [[-80, 58, 26], [62, 58, 26], [-14, 78, 30]]) { const x = cx + dx * k; wall(x, by - h * k, w * k, h * k + 2 * k); poly(c, [[x - 3 * k, by - h * k], [x + w * k / 2, by - h * k - 26 * k], [x + w * k + 3 * k, by - h * k]]); fillV(c, '#4a5a8a', x, 0, x + w * k, 0, 0.15, 0.3); c.fillStyle = '#2a2420'; for (const yy of [0.35, 0.6]) { c.beginPath(); c.moveTo(x + w * k / 2 - 2 * k, by - h * k * (1 - yy) + 6 * k); c.lineTo(x + w * k / 2 - 2 * k, by - h * k * (1 - yy)); c.arc(x + w * k / 2, by - h * k * (1 - yy), 2 * k, Math.PI, 0); c.lineTo(x + w * k / 2 + 2 * k, by - h * k * (1 - yy) + 6 * k); c.fill(); } }
      const fx = cx + 1 * k, fy = by - 78 * k - 26 * k; c.strokeStyle = '#5a4a3a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - 16 * k); c.stroke();
      c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(fx, fy - 16 * k); c.quadraticCurveTo(fx + 8 * k, fy - 16 * k + Math.sin(t * 2) * 2 * k, fx + 15 * k, fy - 13 * k); c.quadraticCurveTo(fx + 8 * k, fy - 10 * k + Math.sin(t * 2 + 1) * 2 * k, fx, fy - 9 * k); c.fill();
      c.beginPath(); c.moveTo(cx - 9 * k, by + 2 * k); c.lineTo(cx - 9 * k, by - 16 * k); c.arc(cx, by - 16 * k, 9 * k, Math.PI, 0); c.lineTo(cx + 9 * k, by + 2 * k); c.fillStyle = '#3a2a1e'; c.fill();
      for (const [dx, col] of [[-170, '#d8c49a'], [-140, '#e0cca4'], [150, '#d8c49a']]) { const x = cx + dx * k; box(c, x - 12 * k, gy - 16 * k + 14 * k, 24 * k, 16 * k, col, 0); poly(c, [[x - 15 * k, gy + 14 * k - 16 * k], [x, gy + 14 * k - 30 * k], [x + 15 * k, gy + 14 * k - 16 * k]]); c.fillStyle = '#8a4a2a'; c.fill(); c.fillStyle = '#4a3020'; c.fillRect(x - 3 * k, gy + 14 * k - 9 * k, 6 * k, 9 * k); }
      person(c, cx - 110 * k, gy + 24 * k, 26 * k, '#3a5a8a', '#c89a72', t, 0); person(c, cx + 110 * k, gy + 26 * k, 26 * k, '#7a3a3a', '#c89a72', t, 2, '#5a4030');
    } },
    { from: 1450, name: 'Port și corăbii', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); c.fillStyle = '#3a80c0'; c.fillRect(0, gy - 8 * k, W, H - gy + 8 * k);
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1; c.beginPath(); for (let r = 0; r < 4; r++) for (let x = ((t * 8 + r * 20) % 40) - 40; x < W; x += 40 * k) { const y = gy + r * 12 * k + 6 * k; c.moveTo(x, y); c.quadraticCurveTo(x + 6 * k, y - 2 * k, x + 12 * k, y); } c.stroke();
      const qx = cx - 200 * k; c.fillStyle = '#8a7a66'; c.fillRect(qx, gy - 4 * k, 150 * k, 10 * k);
      const HS = [[0, 38, '#e8dcc0', '#a8482a'], [28, 46, '#f0e6cc', '#8a3a24'], [58, 34, '#e0d0b0', '#a8482a'], [86, 42, '#ece0c4', '#7a3420'], [114, 36, '#e8d8bc', '#a8482a']];
      for (const [dx, h, col, roof] of HS) {   /* case cu structură de lemn (stil renascentist nordic) */
        const x = qx + dx * k + 4 * k, w = 26 * k, y = gy - 4 * k - h * k;
        c.beginPath(); c.rect(x, y, w, h * k); fillV(c, col, x, 0, x + w, 0, 0.1, 0.2); edge(c, 'rgba(70,45,25,0.6)');
        c.strokeStyle = '#5a3a22'; c.lineWidth = 1.3 * k; c.beginPath(); c.moveTo(x, y + h * k * 0.5); c.lineTo(x + w, y + h * k * 0.5); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h * k); c.moveTo(x, y); c.lineTo(x + w / 2, y + h * k * 0.5); c.moveTo(x + w, y); c.lineTo(x + w / 2, y + h * k * 0.5); c.stroke();
        poly(c, [[x - 2 * k, y], [x + w / 2, y - 18 * k], [x + w + 2 * k, y]]); c.fillStyle = roof; c.fill();
        c.fillStyle = '#4a6a8a'; c.fillRect(x + 4 * k, y + h * k * 0.62, 5 * k, 6 * k); c.fillRect(x + w - 9 * k, y + h * k * 0.62, 5 * k, 6 * k);
      }
      const sx = cx + 90 * k + Math.sin(t * 0.2) * 20 * k, sy = gy + 26 * k + Math.sin(t * 0.9) * 1.5 * k, rk = Math.sin(t * 0.9) * 0.025;  /* caravelă */
      c.save(); c.translate(sx, sy); c.rotate(rk); c.scale(52 * k, 52 * k); c.translate(0, -0.2); ICON.ship(c); c.restore();
      c.fillStyle = '#3a80c0'; c.fillRect(sx - 60 * k, sy + 10 * k, 120 * k, 8 * k);
      for (let i = 0; i < 2; i++) { const bx = ((t * 6 + i * 200) % (W + 60)) - 30, by = gy - 60 * k - i * 14 * k; c.strokeStyle = '#4a4a4a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx - 4 * k, by); c.quadraticCurveTo(bx - 2 * k, by - 3 * k, bx, by); c.quadraticCurveTo(bx + 2 * k, by - 3 * k, bx + 4 * k, by); c.stroke(); }
      person(c, qx + 130 * k, gy - 4 * k, 24 * k, '#2a3a5a', '#c89a72', t, 1, '#1a1a1a');
    } },
    { from: 1760, name: 'Revoluția industrială', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'smog'); hills(c, W, gy - 18 * k, 10 * k, '#8a9078', 11);
      ground(c, W, H, gy, '#7a7a5a', '#5a5a42');
      const fx = cx - 120 * k, fw = 170 * k;   /* fabrică de cărămidă cu acoperiș în dinți de fierăstrău */
      c.beginPath(); c.moveTo(fx, gy + 2 * k); c.lineTo(fx, gy - 40 * k); for (let i = 0; i < 5; i++) { const x = fx + i * fw / 5; c.lineTo(x + fw / 5 * 0.7, gy - 62 * k); c.lineTo(x + fw / 5 * 0.7, gy - 40 * k); c.lineTo(x + fw / 5, gy - 40 * k); } c.lineTo(fx + fw, gy + 2 * k); c.closePath(); fillV(c, '#a8583a', fx, 0, fx + fw, 0, 0.12, 0.25); edge(c, 'rgba(60,25,10,0.5)');
      c.strokeStyle = 'rgba(80,35,15,0.25)'; c.lineWidth = 0.7; c.beginPath(); for (let y = gy - 36 * k; y < gy; y += 4 * k) { c.moveTo(fx, y); c.lineTo(fx + fw, y); } c.stroke();
      c.fillStyle = '#f0d890'; for (let i = 0; i < 6; i++) { const x = fx + 10 * k + i * 26 * k; c.beginPath(); c.moveTo(x, gy - 8 * k); c.lineTo(x, gy - 24 * k); c.arc(x + 6 * k, gy - 24 * k, 6 * k, Math.PI, 0); c.lineTo(x + 12 * k, gy - 8 * k); c.fill(); }
      for (const [dx, h] of [[20, 110], [60, 92]]) { const x = fx + dx * k; c.beginPath(); c.moveTo(x - 6 * k, gy - 40 * k); c.lineTo(x - 4.5 * k, gy - h * k); c.lineTo(x + 4.5 * k, gy - h * k); c.lineTo(x + 6 * k, gy - 40 * k); fillV(c, '#8a3a24', x - 6 * k, 0, x + 6 * k, 0, 0.15, 0.25); c.fillStyle = '#5a2414'; c.fillRect(x - 5.5 * k, gy - h * k - 3 * k, 11 * k, 4 * k); smoke(c, x, gy - h * k - 4 * k, 6 * k, t + dx, '#6a6a6a'); }
      /* locomotivă cu abur pe șine */
      c.fillStyle = '#5a4a3a'; c.fillRect(0, gy + 22 * k, W, 3 * k); c.fillStyle = '#6a5a48'; for (let x = 0; x < W; x += 9 * k) c.fillRect(x, gy + 24 * k, 5 * k, 3 * k);
      const lx = ((t * 14 * k) % (W + 260 * k)) - 130 * k + 0, ly = gy + 22 * k;
      for (const [dx, r] of [[-26, 8], [-8, 8], [14, 6]]) { c.save(); c.translate(lx + dx * k, ly - r * k); c.rotate(t * 3); c.beginPath(); c.arc(0, 0, r * k, 0, 7); c.fillStyle = '#2a2a2e'; c.fill(); c.strokeStyle = '#c0392b'; c.lineWidth = 1.2 * k; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.moveTo(Math.cos(a) * r * k * 0.85, Math.sin(a) * r * k * 0.85); c.lineTo(-Math.cos(a) * r * k * 0.85, -Math.sin(a) * r * k * 0.85); } c.stroke(); c.restore(); }
      c.beginPath(); c.rect(lx - 22 * k, ly - 30 * k, 38 * k, 13 * k); fillV(c, '#2e3a32', 0, ly - 30 * k, 0, ly - 17 * k, 0.25, 0.2); edge(c);
      c.beginPath(); c.rect(lx - 40 * k, ly - 40 * k, 20 * k, 23 * k); fillV(c, '#3a2e2a', 0, ly - 40 * k, 0, ly - 17 * k, 0.2, 0.2); edge(c); c.fillStyle = '#f0d890'; c.fillRect(lx - 35 * k, ly - 36 * k, 9 * k, 7 * k);
      c.fillStyle = '#2a2a2a'; c.fillRect(lx + 4 * k, ly - 42 * k, 6 * k, 12 * k); poly(c, [[lx + 2 * k, ly - 42 * k], [lx + 12 * k, ly - 42 * k], [lx + 14 * k, ly - 47 * k], [lx, ly - 47 * k]]); c.fill();
      c.fillStyle = '#c8a040'; c.fillRect(lx - 22 * k, ly - 25 * k, 38 * k, 1.5 * k);
      smoke(c, lx + 7 * k, ly - 48 * k, 5 * k, t * 1.5, '#d0d0d0');
      person(c, cx + 150 * k, gy + 16 * k, 26 * k, '#3a3a4a', '#c89a72', t, 0, '#1a1a1a'); person(c, cx + 175 * k, gy + 16 * k, 23 * k, '#7a3a4a', '#c89a72', t, 2);
    } },
    { from: 1900, name: 'Orașul secolului XX', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); ground(c, W, H, gy, '#7a8a7a', '#5a665a');
      const B = [[-200, 40, 70, '#c8b8a0'], [-155, 34, 110, '#a8b4c4'], [-115, 44, 84, '#d8c8a8'], [-62, 30, 150, '#b8c4d0'], [-26, 40, 96, '#c8a888'], [20, 36, 128, '#9fb0c4'], [62, 44, 76, '#d0c0a4'], [110, 34, 118, '#b0bccc'], [150, 40, 90, '#c8b098'], [195, 36, 66, '#a8b8c8']];
      for (const [dx, w, h0, col] of B) { const h = h0 * 0.55, x = cx + dx * k, y = gy - h * k; c.beginPath(); c.rect(x - w * k / 2, y, w * k, h * k + 2 * k); fillV(c, col, x - w * k / 2, 0, x + w * k / 2, 0, 0.12, 0.25); edge(c, 'rgba(50,55,70,0.45)'); c.fillStyle = 'rgba(60,80,110,0.55)'; for (let r = 0; r < h / 12 - 1; r++) for (let q = 0; q < w / 10; q++) c.fillRect(x - w * k / 2 + (3 + q * 10) * k, y + (6 + r * 12) * k, 5 * k, 6 * k); }
      const tx = cx - 62 * k, ty = gy - 150 * 0.55 * k; poly(c, [[tx - 8 * k, ty], [tx, ty - 26 * k], [tx + 8 * k, ty]]); c.fillStyle = '#c8d0d8'; c.fill(); c.strokeStyle = '#8a96a6'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(tx, ty - 26 * k); c.lineTo(tx, ty - 40 * k); c.stroke();
      c.fillStyle = '#4a4e56'; c.fillRect(0, gy + 6 * k, W, 14 * k); c.fillStyle = '#e8e0a0'; for (let x = 0; x < W; x += 20 * k) c.fillRect(x, gy + 12 * k, 10 * k, 1.5 * k);
      const carX = ((t * 30 * k) % (W + 80 * k)) - 40 * k; c.beginPath(); Art.roundRectPath(c, carX - 16 * k, gy + 2 * k, 32 * k, 9 * k, 3 * k); fillV(c, '#c0392b', 0, gy, 0, gy + 11 * k, 0.25, 0.2); c.beginPath(); Art.roundRectPath(c, carX - 9 * k, gy - 4 * k, 16 * k, 7 * k, 3 * k); c.fillStyle = '#9a2a20'; c.fill(); c.fillStyle = '#bfe0f0'; c.fillRect(carX - 6 * k, gy - 2.5 * k, 5 * k, 4 * k); c.fillRect(carX, gy - 2.5 * k, 5 * k, 4 * k); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(carX - 9 * k, gy + 11 * k, 3.5 * k, 0, 7); c.arc(carX + 9 * k, gy + 11 * k, 3.5 * k, 0, 7); c.fill();
      const px = ((t * 22 * k) % (W + 120 * k)) - 60 * k, py = gy - 112 * k; c.save(); c.translate(px, Math.max(14 * k, py)); c.scale(20 * k, 20 * k); ICON.plane(c); c.restore();
      person(c, cx + 80 * k, gy + 34 * k, 26 * k, '#2a4a7a', '#c89a72', t, 0); person(c, cx + 104 * k, gy + 34 * k, 24 * k, '#8a4a6a', '#c89a72', t, 2);
    } },
    { from: 1990, name: 'Lumea conectată', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'night'); ground(c, W, H, gy, '#2a3048', '#1a1e30');
      c.fillStyle = 'rgba(255,255,255,0.75)'; let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(rnd() * W, rnd() * (gy - 60 * k), 0.9, 0, 7); c.fill(); }
      c.fillStyle = '#e8e4d0'; c.beginPath(); c.arc(cx + 165 * k, gy - 100 * k, 9 * k, 0, 7); c.fill();
      /* satelit pe orbită */
      const a = t * 0.15, ox = cx + Math.cos(a) * 150 * k, oy = gy - 112 * k + Math.sin(a) * 10 * k;
      c.strokeStyle = 'rgba(160,190,255,0.25)'; c.lineWidth = 1; c.beginPath(); c.ellipse(cx, gy - 112 * k, 150 * k, 10 * k, 0, 0, 7); c.stroke();
      c.save(); c.translate(ox, oy); c.fillStyle = '#3a5ab0'; c.fillRect(-18 * k, -3 * k, 12 * k, 6 * k); c.fillRect(6 * k, -3 * k, 12 * k, 6 * k); c.strokeStyle = 'rgba(200,220,255,0.6)'; c.lineWidth = 0.6; for (const x0 of [-18, 6]) for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo((x0 + i * 4) * k, -3 * k); c.lineTo((x0 + i * 4) * k, 3 * k); c.stroke(); } c.beginPath(); c.rect(-6 * k, -5 * k, 12 * k, 10 * k); fillV(c, '#d8d0b0', -6 * k, 0, 6 * k, 0, 0.2, 0.3); c.restore();
      const B = [[-195, 30, 80], [-160, 34, 140], [-118, 40, 100], [-75, 32, 190], [-38, 38, 130], [5, 44, 210], [52, 34, 150], [92, 40, 120], [134, 32, 176], [172, 38, 96], [210, 30, 70]];
      for (const [dx, w, h0] of B) { const h = h0 * 0.45, x = cx + dx * k, y = gy - h * k; c.beginPath(); c.rect(x - w * k / 2, y, w * k, h * k + 2 * k); const g = c.createLinearGradient(x - w * k / 2, 0, x + w * k / 2, 0); g.addColorStop(0, '#3a4a78'); g.addColorStop(1, '#222c50'); c.fillStyle = g; c.fill(); c.fillStyle = 'rgba(255,220,140,0.75)'; for (let r = 0; r < h / 10 - 1; r++) for (let q = 0; q < w / 8 - 1; q++) if (((r * 7 + q * 3 + dx) % 5) < 2) c.fillRect(x - w * k / 2 + (4 + q * 8) * k, y + (5 + r * 10) * k, 3.5 * k, 4.5 * k); }
      const tx = cx + 5 * k, ty = gy - 210 * 0.45 * k; c.strokeStyle = '#8a96b0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx, ty - 24 * k); c.stroke(); c.fillStyle = '#ff5a5a'; c.beginPath(); c.arc(tx, ty - 24 * k, 2 * k, 0, 7); c.fill();
      /* legături de date între clădiri (internetul) */
      const N = B.map(([dx, w, h]) => [cx + dx * k, gy - h * 0.45 * k]); c.strokeStyle = 'rgba(94,231,255,0.35)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < N.length - 1; i++) { const m = (N[i][0] + N[i + 1][0]) / 2; c.moveTo(N[i][0], N[i][1]); c.quadraticCurveTo(m, Math.min(N[i][1], N[i + 1][1]) - 30 * k, N[i + 1][0], N[i + 1][1]); } c.stroke();
      c.fillStyle = '#5ee7ff'; for (let i = 0; i < N.length - 1; i++) { const u = (t * 0.25 + i * 0.37) % 1, m = (N[i][0] + N[i + 1][0]) / 2, my = Math.min(N[i][1], N[i + 1][1]) - 30 * k, x = (1 - u) * (1 - u) * N[i][0] + 2 * u * (1 - u) * m + u * u * N[i + 1][0], y = (1 - u) * (1 - u) * N[i][1] + 2 * u * (1 - u) * my + u * u * N[i + 1][1]; c.beginPath(); c.arc(x, y, 1.6 * k, 0, 7); c.fill(); }
    } },
    { name: 'Picturile din peșteri', draw(c, W, H, k, t, gy, cx) {
      /* în adâncul peșterii, la lumina unei torțe */
      const rg = c.createLinearGradient(0, 0, 0, H); rg.addColorStop(0, '#3a2818'); rg.addColorStop(0.7, '#6a4a30'); rg.addColorStop(1, '#2a1a10'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(25,14,8,0.35)'; for (let i = 0; i < 22; i++) { c.beginPath(); c.ellipse((i * 131) % W, (i * 71) % (gy - 5 * k), 26 * k, 10 * k, 0.3 + (i % 3) * 0.2, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,220,170,0.08)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse((i * 89 + 40) % W, (i * 47 + 20) % (gy - 5 * k), 20 * k, 6 * k, -0.2, 0, 7); c.fill(); }
      /* animalele pictate: bour, cai, cerb, mamut */
      const beast = (x, y, s, col, kind, f) => { c.save(); c.translate(x, y); c.scale(s * k * (f || 1), s * k); c.fillStyle = col; c.strokeStyle = 'rgba(30,15,8,0.85)'; c.lineWidth = 1.6 / s; c.beginPath();
        if (kind === 'bull') { c.moveTo(-30, -2); c.quadraticCurveTo(-20, -18, 4, -16); c.quadraticCurveTo(20, -24, 28, -12); c.lineTo(36, -6); c.quadraticCurveTo(34, 2, 26, 0); c.lineTo(22, 4); c.lineTo(24, 20); c.lineTo(19, 20); c.lineTo(14, 6); c.lineTo(-16, 6); c.lineTo(-20, 20); c.lineTo(-25, 20); c.lineTo(-26, 4); c.quadraticCurveTo(-34, 2, -30, -2); }
        else if (kind === 'horse') { c.moveTo(-26, -2); c.quadraticCurveTo(-18, -14, 6, -12); c.quadraticCurveTo(14, -14, 20, -24); c.lineTo(30, -20); c.lineTo(26, -14); c.quadraticCurveTo(20, -6, 18, 2); c.lineTo(20, 18); c.lineTo(15, 18); c.lineTo(10, 4); c.lineTo(-14, 4); c.lineTo(-18, 18); c.lineTo(-23, 18); c.lineTo(-24, 2); c.lineTo(-32, 8); }
        else if (kind === 'deer') { c.moveTo(-22, -2); c.quadraticCurveTo(-14, -12, 8, -10); c.lineTo(16, -20); c.lineTo(24, -18); c.lineTo(18, -8); c.lineTo(16, 2); c.lineTo(17, 18); c.lineTo(13, 18); c.lineTo(9, 4); c.lineTo(-12, 4); c.lineTo(-15, 18); c.lineTo(-19, 18); c.lineTo(-20, 2); }
        else { c.moveTo(-30, 4); c.quadraticCurveTo(-30, -24, 0, -26); c.quadraticCurveTo(26, -28, 30, -6); c.quadraticCurveTo(38, 8, 34, 22); c.lineTo(30, 22); c.lineTo(28, 6); c.lineTo(24, 22); c.lineTo(18, 22); c.lineTo(16, 6); c.lineTo(-14, 6); c.lineTo(-16, 22); c.lineTo(-22, 22); c.lineTo(-24, 6); }
        c.closePath(); c.fill(); c.stroke();
        if (kind === 'bull') { c.beginPath(); c.moveTo(28, -14); c.quadraticCurveTo(36, -26, 30, -30); c.moveTo(24, -15); c.quadraticCurveTo(26, -28, 20, -30); c.stroke(); c.fillStyle = 'rgba(30,15,8,0.7)'; c.beginPath(); c.ellipse(-6, -6, 10, 6, 0, 0, 7); c.fill(); }
        if (kind === 'deer') { c.beginPath(); c.moveTo(20, -19); c.lineTo(16, -34); c.lineTo(10, -40); c.moveTo(16, -34); c.lineTo(22, -40); c.moveTo(22, -18); c.lineTo(28, -32); c.lineTo(34, -36); c.stroke(); }
        if (kind === 'horse') { c.beginPath(); c.moveTo(4, -12); c.quadraticCurveTo(12, -20, 18, -24); c.stroke(); }
        c.restore(); };
      beast(cx - 120 * k, gy - 92 * k, 1.5, 'rgba(170,50,25,0.88)', 'bull');
      beast(cx - 10 * k, gy - 110 * k, 1.1, 'rgba(60,35,20,0.85)', 'horse'); beast(cx + 40 * k, gy - 96 * k, 1.0, 'rgba(190,110,40,0.85)', 'horse');
      beast(cx + 125 * k, gy - 104 * k, 1.1, 'rgba(150,40,20,0.8)', 'deer'); beast(cx + 60 * k, gy - 50 * k, 1.0, 'rgba(70,40,25,0.8)', 'mammoth', -1);
      for (const [hx, hy] of [[-185, -60], [-60, -40], [170, -40]]) { const a = [cx + hx * k, gy + hy * k]; c.fillStyle = 'rgba(160,60,30,0.5)'; c.beginPath(); c.ellipse(a[0], a[1], 9 * k, 11 * k, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(70,45,28,0.95)'; c.beginPath(); c.ellipse(a[0], a[1] + 3 * k, 3.5 * k, 4.5 * k, 0, 0, 7); c.fill(); for (let f = 0; f < 5; f++) { c.save(); c.translate(a[0], a[1]); c.rotate(-1.1 + f * 0.5); c.fillRect(-1.2 * k, -9 * k, 2.4 * k, 7 * k); c.restore(); } }
      /* podeaua, vasele cu ocru și torța */
      c.fillStyle = '#2e1e12'; c.beginPath(); c.moveTo(0, gy); c.quadraticCurveTo(W * 0.5, gy - 6 * k, W, gy + 2 * k); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      for (const [dx, col] of [[-30, '#b0402a'], [-16, '#d8a040'], [-2, '#222']]) { c.fillStyle = '#e8dcc0'; c.beginPath(); c.ellipse(cx + dx * k, gy + 12 * k, 6 * k, 3 * k, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(cx + dx * k, gy + 11 * k, 4 * k, 1.6 * k, 0, 0, 7); c.fill(); }
      const fx = cx - 175 * k, fy = gy - 40 * k, fl = 1 + Math.sin(t * 8) * 0.08 + Math.sin(t * 13) * 0.05;
      c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createRadialGradient(fx, fy, 4 * k, fx, fy, 220 * k * fl); lg.addColorStop(0, 'rgba(255,170,70,0.5)'); lg.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = lg; c.fillRect(0, 0, W, H); c.restore();
      c.strokeStyle = '#5a3a20'; c.lineWidth = 4 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(fx + 8 * k, fy + 40 * k); c.lineTo(fx, fy + 4 * k); c.stroke(); flame(c, fx, fy + 4 * k, 6 * k * fl, t);
      /* pictorul, cu mâna ridicată spre perete */
      person(c, cx - 70 * k, gy + 22 * k, 34 * k, '#8a6a44', '#a87a58', t, 1); person(c, cx + 150 * k, gy + 20 * k, 26 * k, '#7a5a3a', '#9a6a48', t, 4);
    } },
    { name: 'Roata', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); hills(c, W, gy - 20 * k, 10 * k, '#c8b07a', 2); ground(c, W, H, gy, '#d8b878', '#a88850');
      tree(c, cx + 185 * k, gy + 2 * k, 52 * k, '#4a8a3a', 'palm'); tree(c, cx - 205 * k, gy + 2 * k, 46 * k, '#4a8a3a', 'palm');
      c.fillStyle = 'rgba(120,90,50,0.35)'; c.fillRect(0, gy + 18 * k, W, 6 * k);
      /* carul cu roți pline tras de un cal: roțile se învârt cât merge */
      const q = 1.5 * k, span = W + 300 * k, wx = ((t * 16 * k + span * 0.5) % span) - 130 * k, wy = gy + 6 * k, rot = wx / (13 * q);
      if (window.Creatures) window.Creatures.draw('horse', c, wx + 54 * q, wy, 34 * q, t * 1.4, { face: 1, speed: 1 });
      c.strokeStyle = '#6a4a28'; c.lineWidth = 2.4 * q; c.beginPath(); c.moveTo(wx + 14 * q, wy - 20 * q); c.lineTo(wx + 40 * q, wy - 22 * q); c.stroke();
      person(c, wx - 8 * q, wy - 20 * q, 30 * k, '#e8553c', '#a87a58', t, 2);
      c.beginPath(); c.rect(wx - 32 * q, wy - 34 * q, 50 * q, 17 * q); fillV(c, '#b9783f', 0, wy - 34 * q, 0, wy - 18 * q); edge(c);
      c.strokeStyle = 'rgba(60,40,20,0.6)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(wx - 32 * q + i * 12.5 * q, wy - 34 * q); c.lineTo(wx - 32 * q + i * 12.5 * q, wy - 17 * q); } c.stroke();
      /* roata plină, din scânduri */
      const plank = (x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = '#d99a55'; c.fill(); Art.grainFill(c, -r, -r, r, r, { dark: 0.4, light: 0.35 }); c.strokeStyle = '#3a2440'; c.lineWidth = Math.max(1.2, r * 0.07); c.stroke(); c.save(); c.clip(); c.lineWidth = Math.max(1, r * 0.05); c.beginPath(); for (const v of [-0.34, 0.34]) { c.moveTo(r * v, -r); c.lineTo(r * v, r); } c.stroke(); c.fillStyle = '#8a5428'; for (const v of [-0.55, 0.55]) { c.fillRect(-r * 0.8, r * v - r * 0.09, r * 1.6, r * 0.18); } c.restore(); c.beginPath(); c.arc(0, 0, r * 0.2, 0, 7); c.fillStyle = '#ffc23d'; c.fill(); c.stroke(); c.restore(); };
      for (const dx of [-20, 7]) plank(wx + dx * q, wy - 12 * q, 13 * q, rot);
      /* meșterul și roata cea mare, proaspăt terminată */
      plank(cx + 118 * k, gy + 2 * k, 30 * k, Math.sin(t * 0.8) * 0.25);
      person(c, cx + 166 * k, gy + 32 * k, 42 * k, '#3f9a94', '#a87a58', t, 3);
      /* olarul la roata olarului (prima folosire a roții) */
      const px = cx - 95 * k, py = gy + 8 * k; c.fillStyle = '#7a5a3a'; c.fillRect(px - 3 * k, py - 14 * k, 6 * k, 16 * k);
      c.beginPath(); c.ellipse(px, py - 15 * k, 20 * k, 5 * k, 0, 0, 7); fillV(c, '#9a7048', 0, py - 20 * k, 0, py - 10 * k); edge(c);
      c.strokeStyle = 'rgba(60,40,20,0.7)'; c.lineWidth = 1.2; const ra = t * 4; c.beginPath(); c.moveTo(px + Math.cos(ra) * 18 * k, py - 15 * k + Math.sin(ra) * 4 * k); c.lineTo(px - Math.cos(ra) * 18 * k, py - 15 * k - Math.sin(ra) * 4 * k); c.stroke();
      c.beginPath(); c.moveTo(px - 8 * k, py - 17 * k); c.quadraticCurveTo(px - 12 * k, py - 28 * k, px - 5 * k, py - 36 * k); c.lineTo(px + 5 * k, py - 36 * k); c.quadraticCurveTo(px + 12 * k, py - 28 * k, px + 8 * k, py - 17 * k); c.closePath(); fillV(c, '#c87a4a', px - 10 * k, 0, px + 10 * k, 0, 0.2, 0.3); edge(c);
      person(c, px - 34 * k, gy + 28 * k, 40 * k, '#d8c8a0', '#a87a58', t, 1);
      for (const [dx, s] of [[40, 1], [56, 0.8], [70, 1.1]]) { const x = px + dx * k, y = gy + 10 * k, h = 18 * k * s; c.beginPath(); c.moveTo(x - 5 * k * s, y); c.quadraticCurveTo(x - 9 * k * s, y - h * 0.6, x - 3 * k * s, y - h); c.lineTo(x + 3 * k * s, y - h); c.quadraticCurveTo(x + 9 * k * s, y - h * 0.6, x + 5 * k * s, y); c.closePath(); fillV(c, '#b8683a', x - 8 * k, 0, x + 8 * k, 0, 0.2, 0.3); edge(c); }
    } },
    { name: 'Atelierul de tipar', draw(c, W, H, k, t, gy, cx) {
      /* pereți de lemn, fereastră, rafturi cu cărți */
      const wg = c.createLinearGradient(0, 0, 0, gy); wg.addColorStop(0, '#6a4a30'); wg.addColorStop(1, '#8a6040'); c.fillStyle = wg; c.fillRect(0, 0, W, gy);
      c.strokeStyle = 'rgba(40,25,15,0.35)'; c.lineWidth = 1; for (let x = 0; x < W; x += 22 * k) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, gy); c.stroke(); }
      ground(c, W, H, gy, '#5a3e28', '#3a2818');
      const wx = cx + 70 * k, wy = gy - 120 * k; c.fillStyle = '#bfe0f4'; c.fillRect(wx, wy, 56 * k, 60 * k); c.strokeStyle = '#4a3020'; c.lineWidth = 4 * k; c.strokeRect(wx, wy, 56 * k, 60 * k); c.lineWidth = 2 * k; c.beginPath(); c.moveTo(wx + 28 * k, wy); c.lineTo(wx + 28 * k, wy + 60 * k); c.moveTo(wx, wy + 30 * k); c.lineTo(wx + 56 * k, wy + 30 * k); c.stroke();
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,240,200,0.08)'; poly(c, [[wx, wy], [wx + 56 * k, wy], [wx - 20 * k, gy + 30 * k], [wx - 100 * k, gy + 30 * k]]); c.fill(); c.restore();
      const sx = cx + 150 * k; for (let r = 0; r < 3; r++) { const y = gy - 30 * k - r * 34 * k; c.fillStyle = '#4a3020'; c.fillRect(sx - 4 * k, y, 70 * k, 4 * k); const cols = ['#a83a2a', '#2a5a8a', '#3a7a3a', '#c89a3a', '#6a3a7a']; for (let i = 0; i < 9; i++) { c.fillStyle = cols[(i + r) % 5]; c.fillRect(sx + i * 7 * k, y - 22 * k + ((i * 3 + r) % 4) * k, 6 * k, 22 * k - ((i * 3 + r) % 4) * k); } }
      /* presa de tipar: cadru, șurub, placa care coboară peste hârtie */
      const pxc = cx - 70 * k, top = gy - 128 * k, press = (Math.sin(t * 1.3) + 1) / 2;
      c.fillStyle = '#5a3a20'; c.fillRect(pxc - 46 * k, top, 12 * k, 128 * k + 6 * k); c.fillRect(pxc + 34 * k, top, 12 * k, 128 * k + 6 * k); c.fillRect(pxc - 52 * k, top - 8 * k, 104 * k, 14 * k); c.fillRect(pxc - 52 * k, gy - 50 * k, 104 * k, 10 * k);
      c.fillStyle = '#9a9a9a'; c.fillRect(pxc - 4 * k, top + 6 * k, 8 * k, 30 * k + press * 14 * k); c.strokeStyle = '#6a6a6a'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(pxc - 4 * k, top + 10 * k + i * 5 * k); c.lineTo(pxc + 4 * k, top + 13 * k + i * 5 * k); c.stroke(); }
      c.fillStyle = '#7a5030'; c.fillRect(pxc - 30 * k, top + 36 * k + press * 14 * k, 60 * k, 9 * k);
      c.strokeStyle = '#5a3a20'; c.lineWidth = 4 * k; c.lineCap = 'round'; const la = -0.6 + press * 1.2; c.beginPath(); c.moveTo(pxc, top + 26 * k); c.lineTo(pxc + Math.cos(la) * 48 * k, top + 26 * k + Math.sin(la) * 14 * k); c.stroke();
      c.fillStyle = '#f4ecd6'; c.fillRect(pxc - 28 * k, gy - 56 * k, 56 * k, 6 * k);
      /* foile tipărite, puse la uscat */
      c.strokeStyle = 'rgba(60,40,20,0.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - 200 * k, gy - 110 * k); c.lineTo(cx + 40 * k, gy - 116 * k); c.stroke();
      for (let i = 0; i < 6; i++) { const x = cx - 190 * k + i * 26 * k, y = gy - 112 * k - i * 0.6 * k, sw = Math.sin(t * 1.1 + i) * 0.05; c.save(); c.translate(x, y); c.rotate(sw); c.fillStyle = '#f4ecd6'; c.fillRect(-9 * k, 0, 18 * k, 24 * k); c.fillStyle = 'rgba(40,30,20,0.6)'; for (let l = 0; l < 6; l++) c.fillRect(-7 * k, 3 * k + l * 3.4 * k, (l === 0 ? 10 : 14) * k, 1.4 * k); c.restore(); }
      /* teancul de cărți și tipograful */
      for (let i = 0; i < 5; i++) { c.fillStyle = ['#8a2a1a', '#2a4a7a', '#6a4a20', '#3a6a3a', '#8a6a2a'][i]; c.fillRect(cx + 10 * k + (i % 2) * 2 * k, gy + 10 * k - i * 6 * k, 34 * k, 6 * k); }
      person(c, pxc + 66 * k, gy + 30 * k, 54 * k, '#3a3a5a', '#c89a72', t, 1, '#2a2a3a');
    } },
    { name: 'Becul electric', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'night'); ground(c, W, H, gy, '#3a3a48', '#24242e');
      c.fillStyle = 'rgba(255,255,255,0.7)'; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(rnd() * W, rnd() * (gy - 70 * k), 0.9, 0, 7); c.fill(); }
      /* casele, ferestrele se aprind una câte una */
      const HS = [[-190, 50, 70, '#8a6a5a'], [-130, 56, 90, '#6a5a6a'], [-60, 48, 76, '#7a6a52'], [100, 52, 84, '#6a5a50'], [165, 48, 72, '#7a6a6a']];
      HS.forEach(([dx, w, h, col], j) => { const x = cx + dx * k, y = gy - h * k; c.beginPath(); c.rect(x - w * k / 2, y, w * k, h * k + 2 * k); fillV(c, col, x - w * k / 2, 0, x + w * k / 2, 0, 0.1, 0.25); edge(c, 'rgba(20,20,30,0.5)'); poly(c, [[x - w * k / 2 - 4 * k, y], [x, y - 20 * k], [x + w * k / 2 + 4 * k, y]]); c.fillStyle = S(col, -0.25); c.fill();
        for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) { const on = ((t * 0.5 + j * 0.37 + r * 0.5 + q * 0.23) % 4) > 0.7; c.fillStyle = on ? '#ffd970' : '#2a2a40'; c.fillRect(x - w * k * 0.32 + q * w * k * 0.38, y + 12 * k + r * 26 * k, 12 * k, 14 * k); } });
      /* felinarele cu bec ale străzii */
      for (const dx of [-95, 20, 135]) { const x = cx + dx * k, top = gy - 90 * k; c.strokeStyle = '#2a2a32'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(x, gy + 6 * k); c.lineTo(x, top); c.quadraticCurveTo(x, top - 8 * k, x + 12 * k, top - 8 * k); c.stroke();
        c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x + 12 * k, top, 2 * k, x + 12 * k, top, 70 * k); g.addColorStop(0, 'rgba(255,220,120,0.55)'); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(x + 12 * k, top, 70 * k, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,220,130,0.12)'; poly(c, [[x + 6 * k, top], [x + 18 * k, top], [x + 50 * k, gy + 20 * k], [x - 26 * k, gy + 20 * k]]); c.fill(); c.restore();
        c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(x + 12 * k, top + 2 * k, 4 * k, 0, 7); c.fill(); }
      /* becul mare din mijloc, cu filamentul lui */
      const bx = cx + 40 * k, by = gy - 100 * k, s = 24 * k, fl = 1 + Math.sin(t * 2) * 0.03;
      c.save(); c.globalCompositeOperation = 'lighter'; const g2 = c.createRadialGradient(bx, by, 2 * k, bx, by, 80 * k * fl); g2.addColorStop(0, 'rgba(255,230,140,0.6)'); g2.addColorStop(1, 'rgba(255,210,100,0)'); c.fillStyle = g2; c.fillRect(0, 0, W, H); c.restore();
      c.save(); c.translate(bx, by); c.scale(s, s); ICON.bulb(c); c.restore();
      c.strokeStyle = '#a06a10'; c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(bx - 6 * k, by - 2 * k); for (let i = 0; i <= 6; i++) c.lineTo(bx - 6 * k + i * 2 * k, by - 6 * k + (i % 2) * 4 * k); c.stroke();
      person(c, cx - 30 * k, gy + 24 * k, 28 * k, '#3a3a50', '#c89a72', t, 0, '#2a2a30'); person(c, cx + 72 * k, gy + 24 * k, 20 * k, '#a04a4a', '#c89a72', t, 3);
    } },
    { name: 'Primul avion', draw(c, W, H, k, t, gy, cx) {
      sky(c, W, H, 'day'); Art.cloud && Art.cloud(c, cx - 120 * k + ((t * 4 * k) % (60 * k)), gy - 120 * k, 18 * k); Art.cloud && Art.cloud(c, cx + 140 * k, gy - 130 * k, 14 * k);
      c.fillStyle = '#4a8ac0'; c.fillRect(0, gy - 16 * k, W, 12 * k);
      hills(c, W, gy - 4 * k, 8 * k, '#e8d8a8', 5); ground(c, W, H, gy, '#e8d4a0', '#c8b080');
      c.fillStyle = 'rgba(120,140,80,0.6)'; for (let i = 0; i < 18; i++) { const x = (i * 67) % W, y = gy + 10 * k + (i * 13) % (30 * k); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3 * k, y - 8 * k); c.moveTo(x, y); c.lineTo(x + 3 * k, y - 8 * k); c.strokeStyle = c.fillStyle; c.lineWidth = 1; c.stroke(); }
      /* șina de lansare din lemn */
      c.fillStyle = '#7a5a36'; c.fillRect(cx - 200 * k, gy + 14 * k, 150 * k, 3 * k);
      /* avionul fraților Wright: zboară jos, de la stânga la dreapta */
      const span = W + 200 * k, u = ((t * 18 * k + span * 0.42) % span) - 100 * k, ay = gy - 46 * k - Math.min(30 * k, Math.max(0, u - (cx - 200 * k)) * 0.15) + Math.sin(t * 2) * 3 * k;
      c.fillStyle = 'rgba(0,0,0,0.15)'; c.beginPath(); c.ellipse(u, gy + 14 * k, 42 * k, 4 * k, 0, 0, 7); c.fill();
      c.save(); c.translate(u, ay); c.rotate(Math.sin(t * 2) * 0.03);
      const wg = (y) => { c.beginPath(); Art.roundRectPath(c, -48 * k, y - 2.5 * k, 96 * k, 5 * k, 2.5 * k); fillV(c, '#e8dcbc', 0, y - 3 * k, 0, y + 3 * k, 0.1, 0.2); edge(c, 'rgba(90,70,40,0.7)', 1); };
      wg(-14 * k); wg(6 * k);
      c.strokeStyle = '#6a5030'; c.lineWidth = 1.2; c.beginPath(); for (const x of [-44, -28, -12, 12, 28, 44]) { c.moveTo(x * k, -12 * k); c.lineTo(x * k, 4 * k); } c.moveTo(-48 * k, -4 * k); c.lineTo(-70 * k, -4 * k); c.moveTo(48 * k, -4 * k); c.lineTo(66 * k, -4 * k); c.stroke();
      c.fillStyle = '#e8dcbc'; c.fillRect(56 * k, -10 * k, 4 * k, 14 * k); c.fillRect(-76 * k, -9 * k, 12 * k, 3 * k);
      c.fillStyle = '#2a3a5a'; c.beginPath(); c.ellipse(4 * k, 2 * k, 10 * k, 3 * k, 0, 0, 7); c.fill(); c.fillStyle = '#c89a72'; c.beginPath(); c.arc(16 * k, 0, 3 * k, 0, 7); c.fill();
      for (const x of [-20, 20]) { const ph = t * 30; c.fillStyle = 'rgba(80,60,40,0.5)'; c.beginPath(); c.ellipse(x * k - 50 * k * 0 - 0, -4 * k, 2 * k, 11 * k * Math.abs(Math.cos(ph)), 0, 0, 7); c.fill(); }
      c.restore();
      /* fratele care aleargă alături și omul cu aparatul de fotografiat */
      person(c, Math.max(cx - 200 * k, u - 30 * k), gy + 26 * k, 28 * k, '#3a3a40', '#c89a72', t * 3, 1, '#2a2a2a');
      c.fillStyle = '#3a2a1a'; c.fillRect(cx + 150 * k, gy - 6 * k, 14 * k, 10 * k); c.strokeStyle = '#3a2a1a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx + 152 * k, gy + 4 * k); c.lineTo(cx + 146 * k, gy + 22 * k); c.moveTo(cx + 157 * k, gy + 4 * k); c.lineTo(cx + 157 * k, gy + 22 * k); c.moveTo(cx + 162 * k, gy + 4 * k); c.lineTo(cx + 168 * k, gy + 22 * k); c.stroke();
      person(c, cx + 180 * k, gy + 24 * k, 26 * k, '#5a4a3a', '#c89a72', t, 2, '#3a3a3a');
    } },
    { name: 'Penicilina', draw(c, W, H, k, t, gy, cx) {
      const wg = c.createLinearGradient(0, 0, 0, gy); wg.addColorStop(0, '#c8d4d0'); wg.addColorStop(1, '#e8ece4'); c.fillStyle = wg; c.fillRect(0, 0, W, gy);
      ground(c, W, H, gy, '#8a6a4a', '#5a4030');
      c.fillStyle = '#7a5a3a'; c.fillRect(0, gy - 4 * k, W, 8 * k);
      /* raftul cu sticle */
      c.fillStyle = '#9a7a5a'; c.fillRect(cx - 210 * k, gy - 110 * k, 120 * k, 4 * k);
      [['#5a9ad0', 14], ['#d0a03a', 18], ['#7ac07a', 12], ['#c05a5a', 16], ['#a0a0d0', 20]].forEach(([col, h], i) => { const x = cx - 200 * k + i * 22 * k; c.fillStyle = 'rgba(220,235,240,0.7)'; c.fillRect(x, gy - 110 * k - h * k, 12 * k, h * k); c.fillStyle = col; c.fillRect(x + 1 * k, gy - 110 * k - h * k * 0.55, 10 * k, h * k * 0.55); });
      /* microscopul */
      const mx = cx - 150 * k; c.fillStyle = '#2a2a32'; c.fillRect(mx - 16 * k, gy - 8 * k, 32 * k, 6 * k); c.save(); c.translate(mx, gy - 8 * k); c.rotate(-0.25); c.fillRect(-3 * k, -46 * k, 7 * k, 46 * k); c.fillRect(-6 * k, -58 * k, 12 * k, 14 * k); c.restore(); c.fillRect(mx - 12 * k, gy - 26 * k, 26 * k, 3 * k);
      /* vasul Petri, mărit: mucegaiul albastru-verde și cercul curat din jurul lui */
      const px = cx + 20 * k, py = gy - 62 * k, R = 54 * k;
      c.fillStyle = 'rgba(0,0,0,0.15)'; c.beginPath(); c.ellipse(px + 4 * k, py + 6 * k, R, R * 0.96, 0, 0, 7); c.fill();
      c.beginPath(); c.arc(px, py, R, 0, 7); c.fillStyle = '#f2e6b0'; c.fill(); c.lineWidth = 3 * k; c.strokeStyle = 'rgba(200,220,230,0.9)'; c.stroke();
      const mxo = px - 14 * k, myo = py - 8 * k, clear = 26 * k + Math.sin(t * 0.6) * 2 * k;
      c.save(); c.beginPath(); c.arc(px, py, R - 2 * k, 0, 7); c.clip();
      let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 70; i++) { const bx = px + (rnd() * 2 - 1) * R, by = py + (rnd() * 2 - 1) * R, d = Math.hypot(bx - mxo, by - myo); if (d < clear) continue; c.fillStyle = 'rgba(200,150,60,0.85)'; c.beginPath(); c.arc(bx, by, 3 * k, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,255,240,0.6)'; c.beginPath(); c.arc(mxo, myo, clear, 0, 7); c.fill();
      for (let i = 0; i < 9; i++) { const a = i * 0.7, r = (6 + (i % 3) * 3) * k; c.fillStyle = i % 2 ? '#3a8a6a' : '#5aa0a0'; c.beginPath(); c.arc(mxo + Math.cos(a) * r * 0.8, myo + Math.sin(a) * r * 0.8, 6 * k, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(mxo + Math.cos(i) * 5 * k, myo + Math.sin(i * 1.3) * 5 * k, 1.5 * k, 0, 7); c.fill(); }
      c.restore();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(px - R * 0.45, py - R * 0.55, R * 0.3, R * 0.1, -0.6, 0, 7); c.fill();
      /* omul de știință, în halat alb */
      person(c, cx + 125 * k, gy + 30 * k, 60 * k, '#f0f0ec', '#d8a882', t, 2);
    } },
    { name: 'Omul pe Lună', draw(c, W, H, k, t, gy, cx) {
      c.fillStyle = '#05060c'; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,0.8)'; let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 50; i++) { c.beginPath(); c.arc(rnd() * W, rnd() * gy, rnd() * 1.1 + 0.3, 0, 7); c.fill(); }
      /* Pământul pe cer */
      const ex = cx + 140 * k, ey = gy - 120 * k, er = 20 * k; c.beginPath(); c.arc(ex, ey, er, 0, 7); c.fillStyle = '#2a6ac0'; c.fill(); c.save(); c.clip(); c.fillStyle = '#5aa04a'; c.beginPath(); c.ellipse(ex - 6 * k, ey - 4 * k, 8 * k, 11 * k, 0.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(ex + 6 * k, ey - 10 * k, 9 * k, 3 * k, 0.2, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,10,0.55)'; c.beginPath(); c.arc(ex - 10 * k, ey, er, 0, 7); c.fill(); c.restore();
      /* solul Lunii, cu cratere */
      c.beginPath(); c.moveTo(0, gy - 6 * k); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, gy - 6 * k - 6 * k * Art.noise1(x / W * 4 + 2)); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); const lg = c.createLinearGradient(0, gy - 12 * k, 0, H); lg.addColorStop(0, '#b8b8b4'); lg.addColorStop(1, '#6a6a68'); c.fillStyle = lg; c.fill();
      for (const [dx, dy, r] of [[-170, 16, 16], [-60, 30, 10], [90, 22, 22], [190, 34, 12], [20, 8, 8]]) { c.fillStyle = 'rgba(60,60,60,0.35)'; c.beginPath(); c.ellipse(cx + dx * k, gy + dy * k, r * k, r * 0.3 * k, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(230,230,225,0.5)'; c.lineWidth = 1; c.beginPath(); c.ellipse(cx + dx * k, gy + dy * k + 1, r * k, r * 0.3 * k, 0, 0.2, Math.PI - 0.2); c.stroke(); }
      /* modulul lunar */
      const lx = cx - 110 * k, ly = gy + 4 * k; c.strokeStyle = '#c8c8c8'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(lx - 22 * k, ly - 20 * k); c.lineTo(lx - 34 * k, ly); c.moveTo(lx + 22 * k, ly - 20 * k); c.lineTo(lx + 34 * k, ly); c.stroke(); c.fillStyle = '#c8c8c8'; c.fillRect(lx - 40 * k, ly - 2 * k, 12 * k, 3 * k); c.fillRect(lx + 28 * k, ly - 2 * k, 12 * k, 3 * k);
      c.beginPath(); c.rect(lx - 24 * k, ly - 34 * k, 48 * k, 18 * k); fillV(c, '#d8a830', lx - 24 * k, 0, lx + 24 * k, 0, 0.3, 0.3); edge(c, 'rgba(90,60,10,0.6)', 1);
      poly(c, [[lx - 18 * k, ly - 34 * k], [lx - 22 * k, ly - 56 * k], [lx - 4 * k, ly - 66 * k], [lx + 18 * k, ly - 60 * k], [lx + 22 * k, ly - 34 * k]]); fillV(c, '#c8c8cc', lx - 20 * k, 0, lx + 20 * k, 0, 0.2, 0.3); edge(c, 'rgba(60,60,70,0.6)', 1);
      c.fillStyle = '#2a2a40'; c.beginPath(); c.moveTo(lx - 12 * k, ly - 54 * k); c.lineTo(lx - 2 * k, ly - 58 * k); c.lineTo(lx - 4 * k, ly - 48 * k); c.closePath(); c.fill();
      /* steagul */
      const fx = cx + 20 * k; c.strokeStyle = '#d8d8d8'; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(fx, gy + 10 * k); c.lineTo(fx, gy - 60 * k); c.lineTo(fx + 34 * k, gy - 60 * k); c.stroke();
      for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#f4f4f4' : '#c8302a'; c.fillRect(fx, gy - 60 * k + i * 3 * k, 34 * k, 3 * k); } c.fillStyle = '#2a3a8a'; c.fillRect(fx, gy - 60 * k, 14 * k, 12 * k);
      /* astronautul: sare încet (gravitație mică) */
      const hop = Math.abs(Math.sin(t * 1.1)) * 16 * k, ax = cx + 80 * k + Math.sin(t * 0.25) * 20 * k, ay = gy + 12 * k - hop;
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(ax, gy + 13 * k, 10 * k * (1 - hop / (40 * k)), 2.5 * k, 0, 0, 7); c.fill();
      c.save(); c.translate(ax, ay); const s = k * 1.15;
      c.fillStyle = '#e8e8e4'; c.strokeStyle = 'rgba(80,80,90,0.7)'; c.lineWidth = 1;
      for (const [x, a] of [[-5, 0.15], [5, -0.15]]) { c.save(); c.translate(x * s, -18 * s); c.rotate(a * Math.sin(t * 2.2)); c.beginPath(); Art.roundRectPath(c, -4 * s, 0, 8 * s, 18 * s, 3 * s); c.fill(); c.stroke(); c.restore(); }
      c.fillStyle = '#c8c8c4'; c.fillRect(-14 * s, -42 * s, 8 * s, 18 * s);
      c.fillStyle = '#e8e8e4'; c.beginPath(); Art.roundRectPath(c, -10 * s, -44 * s, 20 * s, 28 * s, 6 * s); c.fill(); c.stroke();
      for (const sd2 of [-1, 1]) { c.save(); c.translate(sd2 * 10 * s, -40 * s); c.rotate(sd2 * (0.4 + 0.15 * Math.sin(t * 2.2))); c.beginPath(); Art.roundRectPath(c, -3.5 * s, 0, 7 * s, 18 * s, 3 * s); c.fill(); c.stroke(); c.restore(); }
      c.beginPath(); c.arc(0, -52 * s, 10 * s, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(2 * s, -52 * s, 7 * s, 5.5 * s, 0, 0, 7); const vg = c.createLinearGradient(0, -58 * s, 0, -46 * s); vg.addColorStop(0, '#f0c040'); vg.addColorStop(1, '#8a5a10'); c.fillStyle = vg; c.fill();
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-1 * s, -55 * s, 2.5 * s, 1.2 * s, -0.4, 0, 7); c.fill();
      c.restore();
    } },
    { name: 'Inteligența artificială', draw(c, W, H, k, t, gy, cx) {
      const wg = c.createLinearGradient(0, 0, 0, gy); wg.addColorStop(0, '#2a3450'); wg.addColorStop(1, '#3a4668'); c.fillStyle = wg; c.fillRect(0, 0, W, gy);
      ground(c, W, H, gy, '#6a5a50', '#4a3e38');
      /* rețeaua neuronală, pe peretele din spate: semnale care trec prin straturi */
      const L = [3, 5, 5, 2], nx = (i) => cx - 190 * k + i * 42 * k, ny = (i, j) => gy - 70 * k + (j - (L[i] - 1) / 2) * 20 * k;
      c.strokeStyle = 'rgba(120,200,255,0.18)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < L.length - 1; i++) for (let a = 0; a < L[i]; a++) for (let b = 0; b < L[i + 1]; b++) { c.moveTo(nx(i), ny(i, a)); c.lineTo(nx(i + 1), ny(i + 1, b)); } c.stroke();
      const ph = (t * 0.7) % L.length; for (let i = 0; i < L.length; i++) for (let a = 0; a < L[i]; a++) { const on = Math.max(0, 1 - Math.abs(ph - i) * 1.4); c.fillStyle = on > 0.05 ? Art.rgba('#5ee7ff', 0.4 + on * 0.6) : '#3a5070'; c.beginPath(); c.arc(nx(i), ny(i, a), 5 * k, 0, 7); c.fill(); c.strokeStyle = 'rgba(160,220,255,0.6)'; c.stroke(); }
      /* masa cu laptopul: pe ecran, o conversație */
      c.fillStyle = '#8a6a4a'; c.fillRect(cx - 20 * k, gy - 20 * k, 170 * k, 6 * k); c.fillRect(cx - 10 * k, gy - 14 * k, 5 * k, 30 * k); c.fillRect(cx + 135 * k, gy - 14 * k, 5 * k, 30 * k);
      const lx = cx + 40 * k, ly = gy - 20 * k; c.fillStyle = '#2a2c34'; poly(c, [[lx - 4 * k, ly], [lx + 64 * k, ly], [lx + 70 * k, ly - 3 * k], [lx - 10 * k, ly - 3 * k]]); c.fill();
      c.beginPath(); Art.roundRectPath(c, lx - 4 * k, ly - 52 * k, 68 * k, 48 * k, 3 * k); c.fillStyle = '#2a2c34'; c.fill(); c.fillStyle = '#eef4fb'; c.fillRect(lx, ly - 48 * k, 60 * k, 40 * k);
      const step = Math.floor(t * 0.6) % 5, bub = [[0, '#d8e4f4', 30], [1, '#5ab0f0', 36], [0, '#d8e4f4', 24], [1, '#5ab0f0', 40]];
      for (let i = 0; i < Math.min(step, 4); i++) { const [rt, col, w] = bub[i]; c.fillStyle = col; c.beginPath(); Art.roundRectPath(c, rt ? lx + 56 * k - w * k : lx + 4 * k, ly - 45 * k + i * 9 * k, w * k, 7 * k, 3 * k); c.fill(); }
      /* micul robot prietenos de pe masă */
      const rx = cx + 120 * k, ry = gy - 20 * k + Math.sin(t * 2) * 1.5 * k; c.save(); c.translate(rx, ry - 14 * k); c.scale(14 * k, 14 * k); ICON.ai(c); c.restore();
      /* plantă și fereastră cu orașul noaptea */
      c.fillStyle = '#0e1630'; c.fillRect(cx + 150 * k, gy - 130 * k, 60 * k, 70 * k); c.fillStyle = '#ffd970'; for (let i = 0; i < 10; i++) c.fillRect(cx + 154 * k + (i * 13 % 52) * k, gy - 120 * k + (i * 17 % 56) * k, 3 * k, 4 * k); c.strokeStyle = '#8a7a6a'; c.lineWidth = 3 * k; c.strokeRect(cx + 150 * k, gy - 130 * k, 60 * k, 70 * k);
      tree(c, cx - 200 * k, gy + 4 * k, 34 * k, '#4a8a4a');
      person(c, cx + 14 * k, gy + 32 * k, 56 * k, '#4a7ac0', '#c89a72', t, 1); person(c, cx - 34 * k, gy + 32 * k, 40 * k, '#e05a5a', '#d8a882', t, 4);
    } },
  ];
  /* ================= scenele modelate 3D (documentar/ob/ist_*.webp) =================
     Fundalul fiecărei epoci e o randare; focul, fumul, norii, valurile, vehiculele și animalele se mișcă aici.
     Coordonatele P(fx, fy) sunt fracții din randare; `m` = lățimea unui metru la adâncimea respectivă. */
  const ASP = 2.6, TAU3 = Math.PI * 2;
  function cadru(W, H) { const h = Math.max(H, W / ASP), w = h * ASP, x = (W - w) / 2, y = H - h; const P = (fx, fy) => [x + fx * w, y + fy * h]; P.w = w; P.h = h; P.x = x; P.y = y; return P; }
  function placa(c, n, P) { const i = Art.obImg(n); if (!i) return false; c.imageSmoothingQuality = 'high'; c.drawImage(i, P.x, P.y, P.w, P.h); return true; }
  const CER = { zi: ['#2f6fb5', '#7fb2dc', '#dfeaf0'], cald: ['#3d7ab8', '#9cc0d8', '#f0e4cc'], amurg: ['#33406e', '#c47a62', '#f6c48c'], ploios: ['#6f8296', '#a9b3ba', '#d9d4c8'], noapte: ['#03060f', '#0b1a38', '#2a3a5e'] };
  function cer3(c, W, H, fel, t, nori) {
    const q = CER[fel], g = c.createLinearGradient(0, 0, 0, H * 0.72); g.addColorStop(0, q[0]); g.addColorStop(0.6, q[1]); g.addColorStop(1, q[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (fel === 'noapte') { c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { const x = (i * 73.13) % 1 * W + ((i * 197) % 97) / 97 * W % W, y = ((i * 131) % 89) / 89 * H * 0.55; c.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 0.6 + i * 2.1)) * ((i % 5) / 5 + 0.2); const r = 0.5 + (i % 4) * 0.28; c.beginPath(); c.arc(x % W, y, r, 0, 7); c.fill(); } c.globalAlpha = 1; return; }
    const tn = fel === 'amurg' ? '#f0b090' : fel === 'ploios' ? '#c0c4c8' : undefined;
    for (let i = 0; i < (nori === undefined ? 4 : nori); i++) { const s = H * (0.13 + 0.05 * (i % 3)), sp = W + s * 8, x = ((i * 0.37 * sp + t * H * (0.006 + 0.002 * i)) % sp) - s * 4; Art.cloud(c, x, H * (0.16 + 0.13 * ((i * 2) % 3)), s, fel === 'amurg' ? 0.75 : 0.85, tn); }
  }
  const foc3 = (c, x, y, s, t) => Art.foc(c, x, y, s, t), palpaie = (c, x, y, r, t, a) => Art.palpaie(c, x, y, r, t, a);
  function fum3(c, x, y, s, t, col, v) { for (let i = 0; i < 9; i++) { const u = (t * 0.09 * (v || 1) + i / 9) % 1; c.save(); c.globalAlpha = Math.min(1, u * 8) * (1 - u) * 0.62; Art.smoke(c, x + u * u * s * 7 + Math.sin(i * 3 + u * 5) * s * 0.25, y - u * s * 5.5, s * (0.5 + u * 2.1), col || '#8c8a88', i + u); c.restore(); } }
  function steag3(c, x, y, s, t, col, ph) { c.save(); const n = 12; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1.15) / n, o = (q) => Math.sin(t * 3.4 - q * 5 + (ph || 0)) * s * 0.13 * q, sh = Math.cos(t * 3.4 - a * 5 + (ph || 0)); c.fillStyle = S(col, sh * 0.16); c.beginPath(); c.moveTo(x + a * s, y + o(a) + a * s * 0.1); c.lineTo(x + b * s, y + o(b) + b * s * 0.1); c.lineTo(x + b * s, y + s * 0.5 + o(b) - b * s * 0.08); c.lineTo(x + a * s, y + s * 0.5 + o(a) - a * s * 0.08); c.fill(); } c.restore(); }
  function pasari3(c, W, H, t, n, y0) { c.save(); c.strokeStyle = 'rgba(40,44,52,0.65)'; c.lineWidth = Math.max(0.8, H * 0.0035); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const s = H * (0.016 + 0.006 * (i % 3)), x = ((t * H * 0.05 + i * W * 0.23) % (W * 1.2)) - W * 0.1, y = H * (y0 + 0.05 * Math.sin(i * 2.3 + t * 0.3)), f = Math.sin(t * 6 + i * 1.7) * 0.5; c.beginPath(); c.moveTo(x - s, y - s * f); c.quadraticCurveTo(x - s * 0.4, y - s * 0.35, x, y); c.quadraticCurveTo(x + s * 0.4, y - s * 0.35, x + s, y - s * f); c.stroke(); } c.restore(); }
  /* obiect randat cu originea lumii cunoscută: [px origine, py origine, pixeli/metru, lățime, înălțime] */
  const OB3 = { caruta: [241.7, 338.1, 155.3, 900, 263], barca: [449.5, 561, 129.7, 899, 648], caravela: [367.3, 654.4, 37.87, 900, 712], loco: [567.7, 396.1, 97.7, 900, 413], flyer: [519.8, 318, 95.54, 900, 404], astronaut: [187, 875.7, 445.6, 461, 900], auto30: [424, 391.1, 218.6, 900, 415] };
  function pune3(c, n, x, y, m, o) { const q = OB3[n]; return Art.ob(c, 'x_' + n, x, y, q[3] / q[2] * m, 0, Object.assign({ ax: q[0] / q[3], ay: q[1] / q[4] }, o)); }
  function caruta3(c, x, y, m, t, v) {          /* căruța cu roți pline, trasă de un cal */
    const r = 0.56, rot = t * v / r, rt = (dx, dy, z) => Art.ob(c, 'x_roata_l', x + dx * m, y + dy * m - r * m, r * 2.04 * m * z, 0, { ay: 0.5, rot: rot });
    c.fillStyle = 'rgba(50,30,10,0.22)'; c.beginPath(); c.ellipse(x + 1.4 * m, y + 0.02 * m, 3.4 * m, 0.2 * m, 0, 0, 7); c.fill();
    rt(-0.66, -0.16, 0.94); rt(0.84, -0.16, 0.94); pune3(c, 'caruta', x, y, m); rt(-0.82, 0.04, 1); rt(0.68, 0.04, 1);
    if (window.Creatures) window.Creatures.draw('horse', c, x + 4.1 * m, y + 0.03 * m, 2.15 * m, t * 1.1, { face: 1, speed: 1 });
  }
  const R3 = {
    'Oamenii cavernelor'(c, W, H, k, t, P) {
      cer3(c, W, H, 'amurg', t, 3); const [x0, y0] = P(0.55, 0.70), [x1] = P(1.0, 0.7), hz = P(0, 0.685)[1], jos = P(0, 0.9)[1];
      Art.munte(c, 'batran', P(0.80, 0)[0], hz + P.h * 0.02, P.h * 0.26, { a: 0.75 }); const g = c.createLinearGradient(0, hz, 0, jos); g.addColorStop(0, '#9a8a66'); g.addColorStop(1, '#6a5a3c'); c.fillStyle = g; c.fillRect(x0, hz, x1 - x0, jos - hz); Art.strat(c, 'savana', x0, x1, hz, jos, P.h * 0.0011, {});
      if (window.Creatures) { const mx = P(0.79 + Math.sin(t * 0.05) * 0.045, 0)[0]; window.Creatures.draw('elephant', c, mx, P(0, 0.80)[1], P.h * 0.21, t * 0.4, { v: 'mammoth', face: Math.cos(t * 0.05) > 0 ? 1 : -1 }); }
      placa(c, 'ist_pestera', P); const [fx, fy] = P(0.433, 0.925); palpaie(c, fx, fy - P.h * 0.25, P.h * 0.95, t, 0.16); foc3(c, fx, fy, P.h * 0.115, t);
    },
    'Tabără de vânători'(c, W, H, k, t, P) { cer3(c, W, H, 'amurg', t, 4); placa(c, 'ist_tabara', P); const [fx, fy] = P(0.505, 0.925); fum3(c, fx, fy - P.h * 0.13, P.h * 0.03, t, '#9a948e', 1.2); palpaie(c, fx, fy - P.h * 0.08, P.h * 0.5, t, 0.16); foc3(c, fx, fy, P.h * 0.095, t); pasari3(c, W, H, t, 3, 0.2); },
    'Göbekli Tepe'(c, W, H, k, t, P) { cer3(c, W, H, 'cald', t, 3); placa(c, 'ist_gobekli', P); pasari3(c, W, H, t, 4, 0.16); },
    'Sat de agricultori'(c, W, H, k, t, P) {
      cer3(c, W, H, 'zi', t); placa(c, 'ist_sat', P); pasari3(c, W, H, t, 4, 0.14);
      const i = Art.obImg('ist_sat'); if (i) { const n = 16, fx0 = 0.625, fy0 = 0.655, fy1 = 0.955, sw = i.width, sh = i.height;      /* grâul se leagănă în vânt: vârfurile se mișcă, rădăcinile nu */
        for (let q = 0; q < n; q++) { const a = fy0 + (fy1 - fy0) * q / n, b = fy0 + (fy1 - fy0) * (q + 1) / n, am = (1 - q / n) * P.h * 0.006 * Math.sin(t * 1.3 - q * 0.22) * Math.min(1, q / 2), sx = fx0 * sw; c.drawImage(i, sx, a * sh, sw - sx, (b - a) * sh + 0.5, P.x + fx0 * P.w + am, P.y + a * P.h, (1 - fx0) * P.w, (b - a) * P.h + 0.5); } }
    },
    'Sat mare (Çatalhöyük, Cucuteni)'(c, W, H, k, t, P) { cer3(c, W, H, 'zi', t); placa(c, 'ist_satmare', P); pasari3(c, W, H, t, 4, 0.14); },
    'Sumer: zigurat și scriere'(c, W, H, k, t, P) { cer3(c, W, H, 'cald', t, 3); placa(c, 'ist_sumer', P); const m = P.w * 0.0362, sp = 1.5, x = ((t * 0.55 * 0.0362 + 0.28) % sp) - 0.25; caruta3(c, P(x, 0)[0], P(0, 0.795)[1], m, t, 0.55); placa(c, 'ist_sumer_f', P); },
    'Roata'(c, W, H, k, t, P) {
      cer3(c, W, H, 'cald', t, 3); placa(c, 'ist_roata', P); const m = P.w * 0.0555, sp = 1.7, x = ((t * 0.7 * 0.0555 + 0.5) % sp) - 0.3; caruta3(c, P(x, 0)[0], P(0, 0.858)[1], m, t, 0.7); placa(c, 'ist_roata_f', P);
      const [rx, ry] = P(0.2475, 0.828), rw = P.w * 0.0285; c.save(); c.strokeStyle = 'rgba(70,60,50,0.5)'; c.lineWidth = Math.max(0.8, P.h * 0.0035); for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU3 / 3; c.beginPath(); c.ellipse(rx, ry, rw * 0.9, rw * 0.13, 0, a, a + 0.9); c.stroke(); } c.restore();
    },
    'Egiptul Antic'(c, W, H, k, t, P) { cer3(c, W, H, 'cald', t, 2); placa(c, 'ist_egipt', P); const m = P.w * 0.0335, x = ((t * 0.010 + 0.52) % 1.4) - 0.2, bob = Math.sin(t * 1.1) * P.h * 0.003; c.save(); c.globalAlpha = 0.28; const w0 = P(0, 0.722)[1]; c.fillStyle = '#0c1c1c'; c.beginPath(); c.ellipse(P(x, 0)[0], w0, 3 * m, 0.22 * m, 0, 0, 7); c.fill(); c.restore(); pune3(c, 'barca', P(x, 0)[0], w0 + bob + 0.1 * m, m, { rot: Math.sin(t * 0.9) * 0.012 }); placa(c, 'ist_egipt_f', P); pasari3(c, W, H, t, 3, 0.2); },
    'Grecia antică'(c, W, H, k, t, P) { cer3(c, W, H, 'zi', t, 3); placa(c, 'ist_grecia', P); pasari3(c, W, H, t, 4, 0.1); },
    'Roma: apeduct și drum'(c, W, H, k, t, P) { cer3(c, W, H, 'zi', t, 3); pasari3(c, W, H, t, 5, 0.35); placa(c, 'ist_roma', P); },
    'Evul Mediu: castel'(c, W, H, k, t, P) { cer3(c, W, H, 'zi', t); [[0.3755, 0.0648, '#a82018'], [0.6437, 0.0648, '#a82018'], [0.4788, 0.1492, '#c89020'], [0.5404, 0.1492, '#c89020']].forEach((q, i) => { const p = P(q[0], q[1]); steag3(c, p[0], p[1], P.h * 0.07, t, q[2], i * 1.3); }); placa(c, 'ist_castel', P); pasari3(c, W, H, t, 5, 0.12); },
    'Port și corăbii'(c, W, H, k, t, P) {
      cer3(c, W, H, 'zi', t); placa(c, 'ist_port', P); const m = P.w * 0.0152, x = 0.74 + Math.sin(t * 0.06) * 0.06, wy = P(0, 0.752)[1], bob = Math.sin(t * 0.9) * P.h * 0.004;
      c.save(); c.beginPath(); c.rect(P(0.472, 0)[0], 0, W, H); c.clip(); c.save(); c.beginPath(); c.rect(0, 0, W, wy + P.h * 0.004); c.clip(); pune3(c, 'caravela', P(x, 0)[0], wy + 0.9 * m + bob, m, { rot: Math.sin(t * 0.9 + 1) * 0.018 }); c.restore();
      c.globalAlpha = 0.34; for (let i = 0; i < 5; i++) { const y = wy + P.h * (0.004 + 0.011 * i); c.fillStyle = i ? '#1c1712' : '#dfe8ea'; c.beginPath(); c.ellipse(P(x, 0)[0] + Math.sin(t * 1.4 + i * 1.7) * m * 0.5, y, (10.5 - i * 1.5) * m, P.h * (i ? 0.0045 : 0.003), 0, 0, 7); c.fill(); } c.restore(); pasari3(c, W, H, t, 6, 0.24);
    },
    'Revoluția industrială'(c, W, H, k, t, P) {
      cer3(c, W, H, 'ploios', t, 4); [[0.333, 0.1052], [0.4112, 0.0993], [0.642, 0.0997]].forEach((q, i) => { const p = P(q[0], q[1]); fum3(c, p[0], p[1] + P.h * 0.012, P.h * 0.042, t + i * 3.1, '#6e6a68'); }); placa(c, 'ist_industrie', P);
      const m = P.w * 0.0594, v = 1.5, sp = 2.3, x = ((t * v * 0.0594 + 0.62) % sp) - 0.35, X = P(x, 0)[0], Y = P(0, 0.8405)[1]; fum3(c, X + 2.32 * m, Y - 4.0 * m, 0.26 * m, t * 2.2, '#c9c9c6', 1.4); pune3(c, 'loco', X, Y, m);
      for (const q of [-1.22, 0.42]) Art.ob(c, 'x_roata_f', X + (q * 0.988 + 0.115) * m, Y - (0.79 - 0.064) * m, 1.62 * m, 0, { ay: 0.5, rot: t * v / 0.79 }); { const a = t * v / 0.79, bx = Math.cos(a) * 0.33 * m, by = Math.sin(a) * 0.33 * m; c.strokeStyle = '#b9bcc0'; c.lineWidth = 0.085 * m; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + (-1.22 * 0.988 + 0.115) * m + bx, Y - 0.726 * m + by); c.lineTo(X + (0.42 * 0.988 + 0.115) * m + bx, Y - 0.726 * m + by); c.lineTo(X + 1.9 * m, Y - 0.80 * m); c.stroke(); }
      placa(c, 'ist_industrie_f', P);
    },
    'Orașul secolului XX'(c, W, H, k, t, P) { cer3(c, W, H, 'zi', t, 3); const ax = ((t * 0.022 + 0.35) % 1.5) - 0.25; pune3(c, 'flyer', P(ax, 0)[0], P(0, 0.17)[1], P.w * 0.011); placa(c, 'ist_oras', P); const m = P.w * 0.048, x = ((t * 0.11 + 0.45) % 1.6) - 0.3, X = P(x, 0)[0], Y = P(0, 0.836)[1]; c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(X, Y, 2 * m, 0.16 * m, 0, 0, 7); c.fill(); pune3(c, 'auto30', X, Y + Math.sin(t * 11) * m * 0.006, m); placa(c, 'ist_oras_f', P); },
    'Lumea conectată'(c, W, H, k, t, P) {
      cer3(c, W, H, 'noapte', t); const lu = P(0.90, 0.13); Art.ob(c, 'luna', lu[0], lu[1], P.h * 0.13, 0, { ay: 0.5 }); placa(c, 'ist_net', P);
      const a = t * 0.05, sx = P(0.5 + Math.cos(a) * 0.38, 0)[0], sy = P(0, 0.10 + Math.sin(a) * 0.03)[1]; Art.ob(c, 'gps', sx, sy, P.h * 0.17, 0, { ay: 0.5, rot: -0.15 });
      const N = [[0.228, 0.69], [0.3287, 0.0615], [0.5103, 0.1339], [0.6965, 0.1273], [0.754, 0.69]].map((q) => P(q[0], q[1])).concat([[sx, sy]]), L = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 3]]; c.save(); c.globalCompositeOperation = 'lighter';
      L.forEach((l, i) => { const A = N[l[0]], B = N[l[1]], mx = (A[0] + B[0]) / 2, my = Math.min(A[1], B[1]) - P.h * 0.07; c.strokeStyle = 'rgba(90,190,255,0.35)'; c.lineWidth = Math.max(1, P.h * 0.004); c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(mx, my, B[0], B[1]); c.stroke(); for (let j = 0; j < 3; j++) { let u = (t * 0.28 + i * 0.37 + j / 3) % 1; if (j === 1) u = 1 - u; const x = (1 - u) * (1 - u) * A[0] + 2 * u * (1 - u) * mx + u * u * B[0], y = (1 - u) * (1 - u) * A[1] + 2 * u * (1 - u) * my + u * u * B[1], r = P.h * 0.022, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(220,250,255,0.95)'); g.addColorStop(0.3, 'rgba(90,200,255,0.5)'); g.addColorStop(1, 'rgba(60,150,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }); c.restore();
    },
    'Picturile din peșteri'(c, W, H, k, t, P) { c.fillStyle = '#1a0f07'; c.fillRect(0, 0, W, H); placa(c, 'ist_picturi', P); for (const q of R3.torte) { const p = P(q[0], q[1]); palpaie(c, p[0], p[1], P.h * 0.75, t + q[0] * 9, 0.13); foc3(c, p[0], p[1], P.h * 0.05, t + q[0] * 9); } },
    'Atelierul de tipar'(c, W, H, k, t, P) { c.fillStyle = '#1c120a'; c.fillRect(0, 0, W, H); placa(c, 'ist_tipar', P); const s = Math.sin(t * 0.9), pr = s > 0 ? Math.pow(s, 0.6) : 0, i = Art.obImg('ist_tipar_p'); if (i) c.drawImage(i, P.x, P.y + pr * 0.27 * 0.1605 * P.h, P.w, P.h); },
    'Becul electric'(c, W, H, k, t, P) {
      cer3(c, W, H, 'noapte', t); const u = (t % 14) / 14, on = u < 0.12 ? 0 : u < 0.16 ? (u - 0.12) / 0.04 : u < 0.95 ? 1 : 1 - (u - 0.95) / 0.05; placa(c, 'ist_bec0', P); if (on > 0.01) { c.save(); c.globalAlpha = on; placa(c, 'ist_bec', P); c.restore(); }
      const [bx, by] = P(0.5, 0.30), s = P.h * 0.40; if (on > 0.01) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(bx, by - s * 0.1, 0, bx, by - s * 0.1, s * 1.5); g.addColorStop(0, 'rgba(255,205,120,' + 0.6 * on + ')'); g.addColorStop(0.35, 'rgba(255,170,70,' + 0.2 * on + ')'); g.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = g; c.fillRect(bx - s * 1.5, by - s * 1.6, s * 3, s * 3); c.restore(); } Art.ob(c, 'bec', bx, by, 0, s, { ay: 0.5 }); Art.ob(c, 'bec1', bx, by, 0, s, { ay: 0.5, a: on });
    },
    'Primul avion'(c, W, H, k, t, P) {
      cer3(c, W, H, 'zi', t); placa(c, 'ist_avion', P); const m = P.w * 0.0638 * 0.62, sp = 1.7, u = (t * 0.07 + 0.42) % sp - 0.35, sus = Math.pow(Math.max(0, Math.min(1, (u - 0.12) / 0.5)), 1.6), X = P(u, 0)[0], Y0 = P(0, 0.862)[1], Y = Y0 - sus * P.h * 0.34 + Math.sin(t * 2) * P.h * 0.006 * sus;
      c.fillStyle = 'rgba(60,40,20,' + (0.28 - 0.18 * sus) + ')'; c.beginPath(); c.ellipse(X, Y0 + P.h * 0.012, 4 * m, 0.35 * m, 0, 0, 7); c.fill(); pune3(c, 'flyer', X, Y, m, { rot: -0.05 * sus + Math.sin(t * 2) * 0.012 * sus });
      c.save(); c.globalAlpha = 0.25; c.strokeStyle = '#5a4428'; c.lineWidth = m * 0.07; for (const q of [[-2.05, 1.55], [-1.05, 1.3]]) { const r = Math.abs(Math.cos(t * 31 + q[0])) * 1.2 * m; c.beginPath(); c.ellipse(X + q[0] * m, Y - q[1] * m, 0.34 * m, Math.max(1, r), 0, 0, 7); c.stroke(); } c.restore();
      if (u > -0.25 && u < 0.5) { const f = Math.floor(t * 5) % 2, wx = X - 1.1 * P.w * 0.0638, dr = Math.abs(Math.sin(t * 5 * Math.PI)) * P.h * 0.008; Art.ob(c, 'x_wilbur' + f, wx, P(0, 0.925)[1] - dr, 0, P.w * 0.0638 * 1.74, {}); }
      placa(c, 'ist_avion_f', P); pasari3(c, W, H, t, 3, 0.15);
    },
    'Penicilina'(c, W, H, k, t, P) {
      c.fillStyle = '#3a342c'; c.fillRect(0, 0, W, H); placa(c, 'ist_lab', P); const [px, py] = P(0.415, 0.36), r = P.h * 0.325; c.save(); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = P.h * 0.05; c.shadowOffsetY = P.h * 0.02; c.fillStyle = '#c9a860'; c.beginPath(); c.arc(px, py, r * 0.98, 0, 7); c.fill(); c.restore(); Art.ob(c, 'x_petri', px, py, r * 2.02, 0, { ay: 0.5 });
      const q = 0.5 + 0.5 * Math.sin(t * 1.1); c.save(); c.setLineDash([P.h * 0.016, P.h * 0.012]); c.strokeStyle = 'rgba(255,255,255,' + (0.35 + 0.5 * q) + ')'; c.lineWidth = Math.max(1.2, P.h * 0.006); c.beginPath(); c.arc(px - r * 0.38, py - r * 0.34, r * (0.47 + 0.015 * q), 0, 7); c.stroke(); c.restore();
    },
    'Omul pe Lună'(c, W, H, k, t, P) {
      cer3(c, W, H, 'noapte', t); c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, W, H); const pa = P(0.79, 0.20), R = P.h * 0.13; if (window.EarthGlobe) window.EarthGlobe(c, pa[0], pa[1], R, t * 3, [-0.75, -0.25], 0.2);
      const i = Art.obImg('luna_sol'), hz = P(0, 0.60)[1]; if (i) { const w = Math.max(W, (H - hz) / (i.height / i.width) * 1.15), h = w * i.height / i.width; c.drawImage(i, (W - w) / 2, hz, w, Math.max(h, H - hz)); }
      const gy = P(0, 0.87)[1], m = P.h * 0.165; const sh = (x, y, a, b) => { c.fillStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.ellipse(x, y, a, b, 0.05, 0, 7); c.fill(); }; const lx = P(0.30, 0)[0]; sh(lx + P.h * 0.22, gy, P.h * 0.38, P.h * 0.03); Art.ob(c, 'modul_lunar', lx, gy + P.h * 0.02, 0, P.h * 0.58);
      const fx = P(0.50, 0)[0], fy = gy + P.h * 0.02, fh = P.h * 0.33; sh(fx + P.h * 0.08, fy, P.h * 0.1, P.h * 0.006); c.strokeStyle = '#d8dade'; c.lineWidth = P.h * 0.009; c.lineCap = 'round'; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - fh); c.lineTo(fx + fh * 0.62, fy - fh); c.stroke();
      { const w = fh * 0.60, h = fh * 0.36, n = 24; for (let q = 0; q < n; q++) { const u = q / n, dy = Math.sin(u * 13) * h * 0.02, l = 0.5 + 0.5 * Math.cos(u * 13 + 0.6); for (let s = 0; s < 13; s++) { c.fillStyle = (u < 0.4 && s < 7) ? '#1d2f63' : s % 2 ? '#e9e7e2' : '#a8202c'; c.fillRect(fx + u * w, fy - fh + dy + s * h / 13, w / n + 0.6, h / 13 + 0.5); } c.fillStyle = 'rgba(0,0,0,' + 0.32 * (1 - l) + ')'; c.fillRect(fx + u * w, fy - fh + dy, w / n + 0.6, h); } c.fillStyle = '#fff'; for (let a = 0; a < 9; a++) for (let b = 0; b < 6; b++) if ((a + b) % 2 === 0) { c.beginPath(); c.arc(fx + w * (0.03 + a * 0.042), fy - fh + h * (0.05 + b * 0.085), h * 0.014, 0, 7); c.fill(); } }
      const u = (t * 0.55) % 1, hop = 4 * u * (1 - u) * P.h * 0.13, ax = P(0.70 + Math.sin(t * 0.14) * 0.08, 0)[0], ay = gy + P.h * 0.05; sh(ax + P.h * 0.03 + hop * 0.4, ay, P.h * 0.085 * (1 - hop / P.h), P.h * 0.014); pune3(c, 'astronaut', ax, ay - hop, P.h * 0.24, { rot: Math.sin(t * 1.7) * 0.03, flip: Math.cos(t * 0.14) < 0 });
    },
    'Inteligența artificială'(c, W, H, k, t, P) {
      c.fillStyle = '#8a929c'; c.fillRect(0, 0, W, H); placa(c, 'ist_ia', P);
      const L = [4, 5, 5, 3], a = P(0.335, 0.30), b = P(0.545, 0.64), nx = (i) => a[0] + (b[0] - a[0]) * (i / 3), ny = (i, q) => (a[1] + b[1]) / 2 + (q - (L[i] - 1) / 2) * (b[1] - a[1]) * 0.235, ph = (t * 0.7) % 4; c.save();
      c.fillStyle = 'rgba(16,28,48,0.88)'; Art.roundRectPath(c, a[0] - P.h * 0.05, a[1] - P.h * 0.07, b[0] - a[0] + P.h * 0.10, b[1] - a[1] + P.h * 0.14, P.h * 0.03); c.fill();
      for (let i = 0; i < 3; i++) for (let q = 0; q < L[i]; q++) for (let s = 0; s < L[i + 1]; s++) { const on = Math.max(0, 1 - Math.abs(ph - i - 0.5) * 1.5) * (((q * 3 + s * 5 + i) % 3) ? 0.35 : 1); c.strokeStyle = 'rgba(' + (90 + 90 * on) + ',' + (140 + 90 * on) + ',200,' + (0.22 + 0.6 * on) + ')'; c.lineWidth = Math.max(0.6, P.h * 0.0022 * (1 + on)); c.beginPath(); c.moveTo(nx(i), ny(i, q)); c.lineTo(nx(i + 1), ny(i + 1, s)); c.stroke(); }
      for (let i = 0; i < 4; i++) for (let q = 0; q < L[i]; q++) { const on = Math.max(0, 1 - Math.abs(ph - i) * 1.3), r = P.h * 0.019, x = nx(i), y = ny(i, q), g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, on > 0.1 ? '#ffffff' : '#b9c8dc'); g.addColorStop(1, on > 0.1 ? 'rgb(60,' + Math.round(140 + 70 * on) + ',235)' : '#47618a'); if (on > 0.1) { c.shadowColor = '#58c0ff'; c.shadowBlur = P.h * 0.04 * on; } c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.shadowBlur = 0; }
      c.restore(); const e0 = P(0.5783, 0.503), e1 = P(0.6967, 0.6741), ew = e1[0] - e0[0], eh = e1[1] - e0[1], st = Math.floor(t * 0.6) % 6; c.fillStyle = '#eef3f8'; c.fillRect(e0[0], e0[1], ew, eh); [[0, 0.62], [1, 0.72], [0, 0.48], [1, 0.8]].forEach((q, i) => { if (i >= st) return; const w = ew * q[1] * 0.92, h = eh * 0.17, x = q[0] ? e1[0] - w - ew * 0.04 : e0[0] + ew * 0.04, y = e0[1] + eh * (0.06 + i * 0.235); c.fillStyle = q[0] ? '#2f7de0' : '#d3dce6'; Art.roundRectPath(c, x, y, w, h, h * 0.4); c.fill(); c.fillStyle = q[0] ? 'rgba(255,255,255,0.85)' : 'rgba(50,60,80,0.6)'; c.fillRect(x + w * 0.08, y + h * 0.28, w * 0.78, h * 0.12); c.fillRect(x + w * 0.08, y + h * 0.58, w * 0.5, h * 0.12); });
      const ro = P(0.80, 0.975); c.fillStyle = 'rgba(20,14,8,0.28)'; c.beginPath(); c.ellipse(ro[0], ro[1] - P.h * 0.008, P.h * 0.10, P.h * 0.016, 0, 0, 7); c.fill(); Art.ob(c, 'x_robot', ro[0], ro[1] + Math.sin(t * 2) * P.h * 0.003, 0, P.h * 0.36, { rot: Math.sin(t * 1.1) * 0.02 });
    },
  };
  R3.torte = [[0.215, 0.5], [0.72, 0.5]];
  const sceneAt = (yr) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (SCENES[j].from !== undefined && yr >= SCENES[j].from) i = j; return i; };
  const sceneByName = (n) => SCENES.findIndex((q) => q.name === n);
  const MSC = { fire: 'Oamenii cavernelor', cave: 'Picturile din peșteri', wheat: 'Sat de agricultori', wheel: 'Roata', tablet: 'Sumer: zigurat și scriere', pyramid: 'Egiptul Antic', temple: 'Grecia antică', aqueduct: 'Roma: apeduct și drum', castle: 'Evul Mediu: castel', book: 'Atelierul de tipar', ship: 'Port și corăbii', factory: 'Revoluția industrială', bulb: 'Becul electric', plane: 'Primul avion', pill: 'Penicilina', moon: 'Omul pe Lună', web: 'Lumea conectată', ai: 'Inteligența artificială' };

  defineModule({
    id: 'civ', title: 'Evoluția civilizației', sub: 'De la oamenii cavernelor la internet',
    start: function (api) {
      const ctx = api.ctx;
      let x = xOf(-40000), sel = -1, play = false, hold = 0; const NEAR = 0.018;
      const r1 = api.row('');
      const sl = api.slider(r1, { label: 'Anul', min: 0, max: 1, step: 0.001, value: x, fmt: () => yTxt(yearOf(x)), onInput: (v) => { x = v; play = false; bP.innerHTML = '▶ Derulează'; } });
      const bP = api.button(r1, '▶ Derulează', () => { play = !play; hold = 0; if (play && x > 0.995) x = xOf(-40000) - 0.02; bP.innerHTML = play ? '⏸ Pauză' : '▶ Derulează'; });
      const go = (d) => { const xs = M.map((m) => xOf(m.y)); let i = d > 0 ? xs.findIndex((v) => v > x + 1e-4) : xs.length - 1 - xs.slice().reverse().findIndex((v) => v < x - 1e-4); if (i < 0 || i >= xs.length) return; x = xs[i]; sl.set(x); play = false; bP.innerHTML = '▶ Derulează'; };
      const foldNote = () => { const q = document.getElementById('mod-info'); if (q && window.innerHeight > window.innerWidth && q.classList.contains('show')) { q.classList.remove('show'); window.dispatchEvent(new Event('resize')); } };
      api.button(r1, '‹ Anterior', () => { foldNote(); go(-1); }); api.button(r1, 'Următor ›', () => { foldNote(); go(1); });
      const info = document.createElement('div'); info.className = 'mod-readout'; r1.appendChild(info);
      api.say('Apasă <b>Derulează</b> (se oprește la fiecare moment) sau <b>Următor ›</b>, ori atinge o imagine pe axă: urmărești cum s-a schimbat viața oamenilor în ultimii 40.000 de ani, de la <b>oamenii cavernelor</b> până la <b>internet</b>. Graficul arată câți oameni trăiau pe Pământ.', 15000);
      let lay = null;
      function layout() {
        const ph = 0, halfH = Math.max(api.unit, api.H - ph - api.cy);
        const W = api.freeW, top = api.cy - halfH + 4, bottom = api.cy + halfH - 4, avail = bottom - top;
        const narrow = W < 560, medR = clamp(W / 58, 11, 18), dy = medR * 2.15;
        const perY = top + 4, perH = clamp(avail * 0.04, 18, 24);
        const axY = perY + perH + 10 + dy + medR + 2;
        const axB = axY + dy + medR + 8;
        const fBig = Art.fs(api.unit, 0.06, 15), fSm = Art.fs(api.unit, 0.04, 12.5);
        const rest0 = bottom - axB, wide = W >= 820;
        const showText = wide || rest0 > 470, textH = showText ? fBig * 1.3 + fSm * 1.4 + 6 : 0, rest = rest0 - textH;
        const cardH = wide ? 0 : clamp(rest * 0.36, 96, 170);
        const popH = wide ? clamp(rest * 0.2, 44, 96) : (rest - cardH > 300 ? clamp(rest * 0.14, 40, 80) : 0);
        const dioH = Math.max(80, rest - (popH ? popH + 10 : 0) - (wide ? 0 : cardH + 8));
        const X0 = 14;
        lay = { W, top, bottom, x0: X0, w: W - X0 - 14, perY, perH, axY, dy, medR, dioY: axB, dioH, popY: axB + dioH + 10 + (wide ? 0 : cardH + 8), popH, showText, textY: bottom - textH, fBig, fSm, narrow, wide, cardH: wide ? dioH : cardH, cardY: wide ? axB : axB + dioH + 8 };
      }
      const markY = (i) => lay.axY + ((i % 3) - 1) * lay.dy;
      function nearest() { let k = 0, bd = 1e9; M.forEach((m, i) => { const d = Math.abs(xOf(m.y) - x); if (d < bd) { bd = d; k = i; } }); return k; }
      api.pointer({ down: (px, py) => { if (!lay) layout(); if (py >= lay.perY - 4 && py <= lay.perY + lay.perH + 4) { const yy = yearOf(clamp((px - lay.x0) / lay.w, 0, 1)), p = PER.find((q) => yy >= q[1] && yy < q[2]) || PER[PER.length - 1]; x = xOf(Math.max(p[1], -40000) + 1); sl.set(x); play = false; api.say('<b>' + p[0] + '.</b> ' + (PERT[p[0]] || ''), 20000); return; } let best = -1, bd = Math.max(22, lay.medR * 1.5); M.forEach((m, i) => { const mx = lay.x0 + lay.w * xOf(m.y), my = markY(i), d = Math.hypot(px - mx, py - my); if (d < bd) { bd = d; best = i; } }); if (best >= 0) { sel = best; x = xOf(M[best].y); sl.set(x); play = false; bP.innerHTML = '▶ Derulează'; api.say(M[best].e + ' <b>' + M[best].n + '</b> (' + yTxt(M[best].y) + '). ' + M[best].t, 22000); } else if (py > lay.perY) { x = clamp((px - lay.x0) / lay.w, 0, 1); sl.set(x); play = false; } } });
      /* diorama: scena curentă + trecere lină spre următoarea (randată separat, apoi suprapusă) */
      let off = null, sceneA = -1, fadeK = 1, prevScene = -1;
      function drawScene(c, i, w, h, t) { const k = Math.min(h / 165, w / 380), gy = h * 0.76; SCX = w / 2; LWK = k; LWC = Math.max(0.8, Art.lineW(api.unit) * 0.6); c.save(); const r3 = Art.REAL && Art.obImg && R3[SCENES[i].name]; if (r3) { c.beginPath(); c.rect(0, 0, w, h); c.clip(); r3(c, w, h, k, t, cadru(w, h)); } else SCENES[i].draw(c, w, h, k, t, gy, w / 2); c.restore(); }
      let lastInfo = '';
      function frame(dt, t) {
        if (play) { if (hold > 0) hold -= dt; else { const nx = M.map((m) => xOf(m.y)).find((v) => v > x + 1e-4), tg = nx === undefined ? 1 : nx; x = Math.min(tg, x + dt * 0.012); if (x >= tg - 1e-6) { x = tg; hold = 6; if (nx === undefined) { play = false; bP.innerHTML = '↺ De la început'; } } } sl.set(x); }
        layout(); const L = lay, dpr = api.DPR || 1;
        Art.scene(ctx, api.W, api.H, 'lab');
        const X = (y) => L.x0 + L.w * xOf(y), yr = yearOf(x);
        /* perioade */
        PER.forEach((p) => {
          const a = X(p[1]), b = X(p[2]), w = Math.max(2, b - a - 1.5);
          Art.roundRectPath(ctx, a, L.perY, w, L.perH, Math.min(6, w / 2)); ctx.fillStyle = p[3]; ctx.fill();
          const fz = Math.max(12, Math.min(13, L.perH * 0.55)); ctx.save(); ctx.font = Art.font(fz, 700); const tw = ctx.measureText(p[0]).width; ctx.restore();
          if (tw + 8 < w) Art.text(ctx, p[0], a + w / 2, L.perY + L.perH / 2 + 0.5, { size: fz, halo: false });
        });
        const cur = PER.find((p) => yr >= p[1] && yr < p[2]) || PER[PER.length - 1];
        /* axa cu reperele desenate */
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L.x0, L.axY); ctx.lineTo(L.x0 + L.w, L.axY); ctx.stroke();
        const nr = nearest(), cxp = L.x0 + L.w * x;
        ctx.strokeStyle = '#f0a43a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cxp, L.perY + L.perH + 2); ctx.lineTo(cxp, L.dioY - 4); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.beginPath(); M.forEach((m, i) => { const mx = X(m.y); ctx.moveTo(mx, L.axY); ctx.lineTo(mx, markY(i)); }); ctx.stroke();
        M.forEach((m, i) => { if (i === nr) return; const r = L.medR, img = medal(m.ic, r, false, dpr); ctx.drawImage(img, X(m.y) - r - 3, markY(i) - r - 3, (r + 3) * 2, (r + 3) * 2); });
        { const m = M[nr], r = L.medR * 1.35, img = medal(m.ic, r, true, dpr); ctx.drawImage(img, X(m.y) - r - 3, markY(nr) - r - 3, (r + 3) * 2, (r + 3) * 2); }
        /* diorama */
        const dw = L.wide ? Math.min(L.w * 0.63, L.dioH * 2.6) : Math.min(L.w, L.dioH * 2.8), dx0 = L.wide ? L.x0 : L.x0 + (L.w - dw) / 2, dy0 = L.dioY, dh = L.dioH, rr = 1;
        const nm = M[nearest()], si = Math.abs(xOf(nm.y) - x) < NEAR ? sceneByName(MSC[nm.ic]) : sceneAt(yr);
        if (si !== sceneA) { prevScene = sceneA; sceneA = si; fadeK = prevScene < 0 ? 1 : 0; }
        fadeK = Math.min(1, fadeK + dt / 0.6);
        Art.mat(ctx, dx0, dy0, dw, dh);
        ctx.save(); Art.roundRectPath(ctx, dx0, dy0, dw, dh, rr); ctx.clip(); ctx.translate(dx0, dy0);
        if (fadeK < 1 && prevScene >= 0) {
          drawScene(ctx, prevScene, dw, dh, t);
          const pw = Math.round(dw * dpr), phh = Math.round(dh * dpr);
          if (!off || off.width !== pw || off.height !== phh) { off = document.createElement('canvas'); off.width = pw; off.height = phh; }
          const oc = off.getContext('2d'); oc.setTransform(dpr, 0, 0, dpr, 0, 0); oc.clearRect(0, 0, dw, dh); drawScene(oc, sceneA, dw, dh, t);
          ctx.globalAlpha = Art.ease.inOut(fadeK); ctx.drawImage(off, 0, 0, dw, dh); ctx.globalAlpha = 1;
        } else drawScene(ctx, sceneA, dw, dh, t);
        ctx.restore();
        Art.label(ctx, SCENES[sceneA].name, dx0 + 10, dy0 + 10 + Art.labelSize(api.unit) * 0.9, { size: Art.labelSize(api.unit), align: 'left', bg: Art.LABEL_BG, border: false });
        /* fișa cu explicații: reperul cel mai apropiat + perioada */
        { const m = M[nearest()], cx0 = L.wide ? dx0 + dw + 14 : L.x0, cy0 = L.cardY, cw = L.wide ? L.x0 + L.w - cx0 : L.w, ch = L.cardH, pad = 14, fz = Math.max(12.5, Math.min(16, L.fSm * 1.05));
          const I2 = Art.card(ctx, cx0, cy0, cw, ch);
          const near = Math.abs(xOf(m.y) - x) < NEAR, r = Math.min(30, ch * 0.16);
          let yy = cy0 + pad;
          if (near) { const img = medal(m.ic, r, true, dpr); ctx.drawImage(img, cx0 + pad - 3, yy - 3, (r + 3) * 2, (r + 3) * 2);
            Art.text(ctx, m.n, cx0 + pad + r * 2 + 10, yy + r * 0.6, { size: fz * 1.2, align: 'left', halo: false, weight: 800, color: I2.title });
            Art.text(ctx, yTxt(m.y), cx0 + pad + r * 2 + 10, yy + r * 1.45, { size: fz * 0.9, align: 'left', halo: false, weight: 600, color: I2.dim });
            yy += r * 2 + 10; }
          else { Art.text(ctx, cur[0], cx0 + pad, yy + fz * 0.7, { size: fz * 1.2, align: 'left', halo: false, weight: 800, color: I2.title }); yy += fz * 1.8; }
          const body = (near ? m.t : (PERT[cur[0]] || '')).replace(/<[^>]+>/g, '');
          ctx.save(); ctx.font = Art.font(fz, 500); const words = body.split(' '), lines = []; let ln = ''; for (const w2 of words) { const tt = ln ? ln + ' ' + w2 : w2; if (ctx.measureText(tt).width > cw - pad * 2) { lines.push(ln); ln = w2; } else ln = tt; } if (ln) lines.push(ln); ctx.restore();
          const lh = fz * 1.38, maxL = Math.max(1, Math.floor((cy0 + ch - pad - yy) / lh));
          lines.slice(0, maxL).forEach((l2, i) => { const last = i === maxL - 1 && lines.length > maxL; Art.text(ctx, last ? l2.replace(/\s*\S*$/, '…') : l2, cx0 + pad, yy + lh * (i + 0.5), { size: fz, align: 'left', halo: false, weight: 500, color: I2.text }); });
          if (near && L.wide && yy + lh * (lines.length + 1.5) < cy0 + ch - pad) { const py = yy + lh * (lines.length + 1); ctx.fillStyle = cur[3]; Art.roundRectPath(ctx, cx0 + pad, py - fz * 0.8, cw - pad * 2, fz * 1.6, 8); ctx.fill(); Art.text(ctx, 'Perioada: ' + cur[0], cx0 + pad + 10, py, { size: fz * 0.9, align: 'left', halo: false, weight: 700 }); }
        }
        /* populația: curbă netedă */
        const pn = popAt(yr);
        if (L.popH > 0) {
        const pY = L.popY, pH = L.popH, base = pY + pH, yOfP = (pp) => base - (pH - 22) * Math.pow(pp / 8.1e9, 0.55);
        Art.roundRectPath(ctx, L.x0, pY, L.w, pH, 12); ctx.fillStyle = '#183227'; ctx.fill();
        Art.text(ctx, 'Câți oameni trăiesc pe Pământ', L.x0 + 12, pY + 13, { size: Math.max(12, L.fSm - 0.5), align: 'left', halo: false, color: 'rgba(235,240,255,0.8)', weight: 700 });
        ctx.save(); Art.roundRectPath(ctx, L.x0, pY, L.w, pH, 12); ctx.clip();
        const curve = []; for (let i = 0; i <= 160; i++) { const xx = i / 160; curve.push([L.x0 + L.w * xx, yOfP(popAt(yearOf(xx)))]); }
        ctx.strokeStyle = 'rgba(150,200,255,0.22)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]); ctx.beginPath(); curve.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
        const past = curve.filter((p) => p[0] <= cxp); past.push([cxp, yOfP(popAt(yr))]);
        ctx.beginPath(); ctx.moveTo(L.x0, base); past.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(cxp, base); ctx.closePath();
        const g = ctx.createLinearGradient(0, pY, 0, base); g.addColorStop(0, 'rgba(110,190,255,0.55)'); g.addColorStop(1, 'rgba(110,190,255,0.08)'); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.beginPath(); past.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        const py0 = yOfP(pn);
        /* oameni mici = cât de mulți (siluete desenate) */
        const nPeople = clamp(Math.round(Math.pow(pn / 8.1e9, 0.4) * 60), 1, 60), ph = clamp(pH * 0.2, 9, 14), cols = Math.max(10, Math.floor((L.w * 0.42) / (ph * 0.75)));
        ctx.fillStyle = 'rgba(200,230,255,0.75)';
        for (let i = 0; i < nPeople; i++) { const r = Math.floor(i / cols), q = i % cols, hx = L.x0 + 14 + q * ph * 0.75, hy = pY + 26 + ph + r * ph * 1.25; if (hy > base - 4) break; ctx.beginPath(); ctx.arc(hx, hy - ph * 0.78, ph * 0.17, 0, 7); ctx.moveTo(hx - ph * 0.22, hy); ctx.quadraticCurveTo(hx - ph * 0.24, hy - ph * 0.55, hx, hy - ph * 0.58); ctx.quadraticCurveTo(hx + ph * 0.24, hy - ph * 0.55, hx + ph * 0.22, hy); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cxp, pY + 4); ctx.lineTo(cxp, base - 2); ctx.stroke();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(cxp, py0, 4.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#1c1a28'; ctx.lineWidth = 2; ctx.stroke();
        { const s = popTxt(pn); ctx.save(); ctx.font = Art.font(L.fSm, 800); const tw = ctx.measureText(s).width + L.fSm * 1.1; ctx.restore(); Art.label(ctx, s, clamp(cxp, L.x0 + tw / 2 + 4, L.x0 + L.w - tw / 2 - 4), clamp(py0 - L.fSm * 1.4, pY + L.fSm * 2.4, base - L.fSm), { size: L.fSm, bg: 'rgba(255,209,102,0.95)', color: '#2a1a05', weight: 800, border: false }); }
        }
        /* anul și descrierea */
        const n = M[nr];
        if (L.showText) { const ty = L.textY + L.fBig * 0.75;
        let tx = L.x0;
        if (Math.abs(yearOf(x) - n.y) < 600) { const r = L.fBig * 0.62, img = medal(n.ic, r, true, dpr); ctx.drawImage(img, tx - 3, ty - r - 3, (r + 3) * 2, (r + 3) * 2); tx += r * 2 + 8; }
        Art.text(ctx, yTxt(yr), tx, ty, { size: L.fBig, align: 'left', halo: false, weight: 800 });
        { const line = 'În jur de ' + popTxt(pn) + ' de oameni pe Pământ · epoca: ' + cur[0], o = { size: L.fSm, align: 'left', halo: false, weight: 600, color: 'rgba(235,240,255,0.85)' };
          ctx.save(); ctx.font = Art.font(L.fSm, 600); const fits = ctx.measureText(line).width < L.w; ctx.restore();
          if (fits) Art.text(ctx, line, L.x0, ty + L.fBig * 0.75 + L.fSm * 0.85, o);
          else { Art.text(ctx, 'În jur de ' + popTxt(pn) + ' de oameni pe Pământ', L.x0, ty + L.fBig * 0.72 + L.fSm * 0.6, o); Art.text(ctx, 'epoca: ' + cur[0], L.x0, ty + L.fBig * 0.72 + L.fSm * 1.75, o); } }
        }
        const s2 = '<b>' + yTxt(yr) + '</b> · ' + cur[0] + ' · aproape: <b>' + n.e + ' ' + n.n + '</b> (' + yTxt(n.y) + ') · ~<b>' + popTxt(pn) + '</b> de oameni';
        if (s2 !== lastInfo) { info.innerHTML = s2; lastInfo = s2; }
        void sel;
      }
      return { frame: frame };
    }
  });
})();
