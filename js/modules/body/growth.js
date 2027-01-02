/* Modul: Cum creștem — de la bebeluș la bunic */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  /* înălțimea medie (cm) după vârstă */
  const HT = [[0, 50], [1, 75], [2, 87], [3, 96], [4, 103], [5, 110], [6, 116], [7, 122], [8, 128], [10, 138], [12, 150], [14, 162], [16, 170], [18, 174], [30, 175], [60, 173], [80, 168]];
  const ht = (a) => { for (let i = 1; i < HT.length; i++) if (a <= HT[i][0]) { const k = (a - HT[i - 1][0]) / (HT[i][0] - HT[i - 1][0]); return lerp(HT[i - 1][1], HT[i][1], k); } return 168; };
  const MS = [[0, '👶 Bebeluș', 'Un bebeluș are capul mare față de corp (un sfert din toată înălțimea!) și are aproape <b>300 de oase</b>. Doarme mult și bea lapte.'], [1, '🚶 Primii pași', 'Pe la <b>1 an</b>, copiii fac primii pași și spun primele cuvinte. Au crescut deja cu 25 cm!'], [3, '🧒 Copil mic', 'La <b>3 ani</b> au toți cei 20 de dinți de lapte. Aleargă, sar și pun o mulțime de întrebări: „De ce?”'], [6, '🎒 Școlar', 'Pe la <b>6 ani</b> încep să cadă dinții de lapte și să crească cei definitivi. Începe școala!'], [12, '🧑 Adolescent', 'În adolescență corpul crește foarte repede, uneori 10 cm într-un an! Vocea se schimbă și corpul se transformă.'], [18, '🧑‍🦱 Adult', 'Pe la <b>18–20 de ani</b> oasele se opresc din crescut. Unele oase s-au unit între ele: un adult are <b>206 oase</b>.'], [40, '🧔 Adult', 'Corpul nu mai crește, dar se reface mereu: pielea se schimbă complet cam o dată pe lună!'], [65, '👴 Bunic', 'La bătrânețe părul albește, pielea face riduri, iar omul poate să se micșoreze cu câțiva centimetri, pentru că se tasează discurile dintre vertebre.']];
  const plain = (s) => s.replace(/^[^A-Za-zĂÂÎȘȚăâîșț]+/, '');           // titlul fără emoji (pe canvas nu desenăm emoji)

  /* omul, îmbrăcat după vârstă */
  function person(ctx, x, gy, age, hpx, t) {
    const old = clamp((age - 55) / 25, 0, 1), K = window.Creatures;
    const shirt = age < 1.6 ? '#8fd0f0' : age < 3 ? '#6fc3ee' : age < 13 ? '#ee6a58' : age < 30 ? '#4a7ad0' : age < 60 ? '#3a8a6a' : '#8f78c4';
    return window.People.draw(ctx, x, gy, hpx, t, {
      age: age, shadow: true, seed: 2, shirt: shirt, pants: age < 13 ? '#3f5f9a' : age < 60 ? '#34415e' : '#5b5348', shoes: age < 13 ? '#f1eee8' : '#5a4636',
      hair: age < 1.5 ? '#b98c5e' : K.mix('#5a3a1a', '#e8e8ec', old), shorts: age >= 1.6 && age < 12, sleeve: age < 1.6 || age >= 60 ? 'long' : 'short',
      beard: clamp((age - 27) / 5, 0, 1) * 0.9, glasses: old > 0.2, cane: old > 0.45, look: [Math.sin(t * 0.4) * 0.35, 0.05],
      armR: old > 0.45 ? 0.32 : undefined, elbowR: old > 0.45 ? -0.15 : undefined
    });
  }
  /* pictograme mici, desenate (în locul emoji-urilor) */
  const ICON = [
    function (c, s) { c.rotate(-0.5); c.fillStyle = '#f0c95a'; A.roundRectPath(c, -s, -s * 0.3, s * 2, s * 0.6, s * 0.1); c.fill(); c.strokeStyle = '#7a5a1a'; c.lineWidth = s * 0.1; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(i * s * 0.26, -s * 0.3); c.lineTo(i * s * 0.26, i % 2 ? -s * 0.08 : 0.02 * s); } c.stroke(); },
    function (c, s) { c.rotate(-0.6); c.fillStyle = '#efe6d2'; c.fillRect(-s * 0.7, -s * 0.16, s * 1.4, s * 0.32); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.beginPath(); c.arc(sx * s * 0.75, sy * s * 0.2, s * 0.26, 0, TAU); c.fill(); } },
    function (c, s) { c.fillStyle = '#f7f4ee'; c.beginPath(); c.moveTo(-s * 0.7, -s * 0.5); c.bezierCurveTo(-s * 0.7, -s, -s * 0.1, -s * 0.8, 0, -s * 0.62); c.bezierCurveTo(s * 0.1, -s * 0.8, s * 0.7, -s, s * 0.7, -s * 0.5); c.bezierCurveTo(s * 0.7, 0, s * 0.5, s * 0.9, s * 0.3, s * 0.9); c.quadraticCurveTo(s * 0.1, s * 0.3, 0, s * 0.2); c.quadraticCurveTo(-s * 0.1, s * 0.3, -s * 0.3, s * 0.9); c.bezierCurveTo(-s * 0.5, s * 0.9, -s * 0.7, 0, -s * 0.7, -s * 0.5); c.fill(); },
    function (c, s) { c.fillStyle = '#aab4c4'; c.beginPath(); c.moveTo(-s * 0.55, -s * 0.35); c.lineTo(s * 0.55, -s * 0.35); c.lineTo(s * 0.9, s * 0.8); c.lineTo(-s * 0.9, s * 0.8); c.closePath(); c.fill(); c.strokeStyle = '#aab4c4'; c.lineWidth = s * 0.2; c.beginPath(); c.arc(0, -s * 0.55, s * 0.3, 0, TAU); c.stroke(); },
    function (c, s) { c.fillStyle = '#e8394f'; c.beginPath(); c.moveTo(0, s * 0.85); c.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.6, -s * 1.1, 0, -s * 0.4); c.bezierCurveTo(s * 0.6, -s * 1.1, s * 1.5, -s * 0.2, 0, s * 0.85); c.fill(); }
  ];
  /* camera: perete, plintă și podea de lemn — desenate o singură dată */
  function room(ctx, x0, y0, x1, y1, gy) {
    if (A.REAL && A.cam) { ctx.save(); x0 += 590; x1 -= 590; y0 += 390; y1 -= 390; ctx.translate(x0, y0); const ok = A.cam(ctx, 'camera_c', x1 - x0, y1 - y0, gy + 14 - y0); ctx.restore(); if (ok) return; }
    /* tapet cu avioane de hârtie, lambriu de lemn vopsit, fereastră și jucării */
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, gy - y0); ctx.fillStyle = '#f0d9a6'; ctx.fill(); A.grainFill(ctx, 0, y0, 0, gy + 200, { dark: 0.08, light: 0 });
    for (let j = 0, y = gy - 196; y > y0; y -= 84, j++) for (let x = Math.ceil(x0 / 120) * 120 + (j % 2) * 60; x < x1; x += 120) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35 + (j % 3) * 0.2); ctx.fillStyle = 'rgba(196,110,60,0.26)'; ctx.beginPath(); ctx.moveTo(-15, -3); ctx.lineTo(17, 0); ctx.lineTo(-11, 10); ctx.lineTo(-7, 2); ctx.fill(); ctx.fillStyle = 'rgba(196,110,60,0.14)'; ctx.beginPath(); ctx.moveTo(-7, 2); ctx.lineTo(17, 0); ctx.lineTo(-11, 10); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#7fb0a4'; ctx.fillRect(x0, gy - 150, x1 - x0, 150); ctx.fillStyle = 'rgba(30,70,64,0.22)'; for (let x = Math.ceil(x0 / 46) * 46; x < x1; x += 46) ctx.fillRect(x, gy - 148, 2.5, 148); ctx.fillStyle = '#e9f2ea'; ctx.fillRect(x0, gy - 158, x1 - x0, 11); ctx.fillStyle = 'rgba(30,50,60,0.2)'; ctx.fillRect(x0, gy - 147, x1 - x0, 4);
    if (x1 > 1320) { const wx = 1010, wy = gy - 430 + 90; ctx.fillStyle = 'rgba(70,50,30,0.2)'; ctx.fillRect(wx - 6, wy + 6, 232, 174); ctx.fillStyle = '#f6f2e4'; ctx.fillRect(wx - 12, wy - 12, 232, 184); ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, 208, 158); ctx.clip(); ctx.fillStyle = '#8fcbd0'; ctx.fillRect(wx, wy, 208, 158); A.land(ctx, wx, wx + 208, wy + 150, 0.42, 0, { kind: 'sat', shift: 900 }); ctx.restore(); ctx.fillStyle = '#f6f2e4'; ctx.fillRect(wx + 100, wy, 8, 158); ctx.fillRect(wx, wy + 62, 208, 7); ctx.fillStyle = '#d9cfb2'; ctx.fillRect(wx - 22, wy + 172, 252, 9); }
    /* podeaua */
    const fg = ctx.createLinearGradient(0, gy, 0, y1); fg.addColorStop(0, '#a47748'); fg.addColorStop(1, '#c99c68'); ctx.fillStyle = fg; ctx.fillRect(x0, gy, x1 - x0, y1 - gy);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, gy, x1 - x0, y1 - gy); ctx.clip();
    ctx.strokeStyle = 'rgba(80,48,22,0.35)'; ctx.lineWidth = 1.4; const vx = 500, vy = gy - 260;
    ctx.beginPath(); for (let i = -30; i <= 30; i++) { const bx = vx + i * 95; ctx.moveTo(vx + (bx - vx) * (gy - vy) / 600, gy); ctx.lineTo(vx + (bx - vx) * (gy + 400 - vy) / 600, gy + 400); } ctx.stroke();
    ctx.strokeStyle = 'rgba(80,48,22,0.22)'; ctx.beginPath(); for (let i = -30; i <= 30; i++) { const yy = gy + 14 + ((i * 37 + 900) % 5) * 22, bx = vx + (i + 0.5) * 95, k0 = (yy - vy) / 600; ctx.moveTo(vx + (bx - 47 - vx) * k0, yy); ctx.lineTo(vx + (bx + 47 - vx) * k0, yy); } ctx.stroke();
    ctx.restore();
    /* plinta */
    const pg = ctx.createLinearGradient(0, gy - 22, 0, gy); pg.addColorStop(0, '#f6f4ee'); pg.addColorStop(1, '#d6d2c6'); ctx.fillStyle = pg; ctx.fillRect(x0, gy - 22, x1 - x0, 22);
    ctx.fillStyle = 'rgba(40,28,14,0.3)'; ctx.fillRect(x0, gy - 1, x1 - x0, 3);
    const sg = ctx.createLinearGradient(0, gy, 0, gy + 26); sg.addColorStop(0, 'rgba(40,24,10,0.28)'); sg.addColorStop(1, 'rgba(40,24,10,0)'); ctx.fillStyle = sg; ctx.fillRect(x0, gy + 2, x1 - x0, 26);
  }
  /* metrul de lemn prins pe perete */
  function ruler(ctx, x, gy, ppc, fsz) {
    const w = 46, H = 200 * ppc;
    ctx.fillStyle = 'rgba(30,40,60,0.2)'; ctx.fillRect(x + 5, gy - H + 4, w, H - 4);
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#f4d792'); g.addColorStop(0.5, '#e9c577'); g.addColorStop(1, '#cfa554'); ctx.fillStyle = g; A.roundRectPath(ctx, x, gy - H - 8, w, H + 8, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(150,105,40,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 5; i++) { const xx = x + 6 + i * 8.5; ctx.moveTo(xx, gy - H - 4); ctx.bezierCurveTo(xx + 3, gy - H * 0.7, xx - 3, gy - H * 0.3, xx + 1, gy - 2); } ctx.stroke();
    ctx.strokeStyle = A.ink('#d8b060'); ctx.lineWidth = 1.5; A.roundRectPath(ctx, x, gy - H - 8, w, H + 8, 5); ctx.stroke();
    ctx.fillStyle = '#4a3814';
    for (let c = 0; c <= 200; c += 5) { const y = gy - c * ppc, big = c % 50 === 0, mid = c % 10 === 0; ctx.fillRect(x, y - (big ? 1.5 : 0.8), big ? 30 : mid ? 18 : 10, big ? 3 : 1.6); }
    for (let c = 50; c <= 200; c += 50) A.text(ctx, c + ' cm', x + w + 10, gy - c * ppc, { size: fsz(15), color: '#2c3a52', align: 'left', halo: false });
    ctx.fillStyle = '#8f96a3'; for (const yy of [gy - H + 6, gy - H * 0.5, gy - 14]) { ctx.beginPath(); ctx.arc(x + w - 8, yy, 2.6, 0, TAU); ctx.fill(); }
  }
  defineModule({
    id: 'growth', title: 'Cum creștem', sub: 'De la bebeluș la bunic', ownZoom: false,
    start: function (api) {
      const ctx = api.ctx; let age = 6, play = false, lastMs = -1;
      const r = api.row('');
      const sl = api.slider(r, { label: 'Vârsta', min: 0, max: 80, step: 0.1, value: age, fmt: (v) => v < 1 ? Math.round(v * 12) + ' luni' : Math.floor(v) + (Math.floor(v) === 1 ? ' an' : ' ani'), onInput: (v) => { age = v; play = false; pb.classList.remove('on'); } });
      const pb = api.button(r, '▶ Crește!', () => { play = !play; pb.classList.toggle('on', play); if (play && age > 79) age = 0; });
      api.button(r, '🧒 Câți ani ai tu?', () => { age = 6; sl.set(6); });
      return {
        frame: function (dt, t) {
          if (play) { age += dt * (age < 20 ? 2 : 6); if (age >= 80) { age = 80; play = false; pb.classList.remove('on'); } sl.set(age); }
          const ms = MS.filter((m) => age >= m[0]).pop(); if (ms[0] !== lastMs) { lastMs = ms[0]; api.say('<b>' + ms[1] + '.</b> ' + ms[2]); }
          A.scene(ctx, api.W, api.H, 'body');
          /* pe ecran lat: fișa în stânga, metrul și omul în dreapta; pe ecran îngust: fișa sus, scena dedesubt */
          const tall = api.freeW < 640, DW = tall ? 600 : 1000, DH = tall ? 900 : 600;
          const v = window.Fit(api, DW, DH), fsz = (px) => Math.max(px, 12 / v.k);
          ctx.save(); v.apply(ctx);
          const gy = tall ? 850 : 560, ppc = tall ? 560 / 200 : 480 / 200;             // pixeli pe cm
          const RX = tall ? 60 : 400, PX = tall ? 370 : 720, LX = tall ? 520 : 880;
          const b0 = v.inv(0, 0), b1 = v.inv(api.W, api.H);
          room(ctx, b0[0] - 600, b0[1] - 400, b1[0] + 600, b1[1] + 400, gy);
          ruler(ctx, RX, gy, ppc, fsz);
          /* liniuțe trase cu creionul pe perete la fiecare an (ca acasă) */
          for (const a of [1, 3, 6, 10, 14, 18]) if (age >= a) { const y = gy - ht(a) * ppc, mx = RX + (tall ? 120 : 130); ctx.strokeStyle = 'rgba(52,62,84,0.6)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx, y + 1); ctx.quadraticCurveTo(mx + 20, y - 1.5, mx + 42, y); ctx.stroke(); A.text(ctx, a + (a === 1 ? ' an' : ' ani'), mx + 50, y, { size: fsz(13), color: 'rgba(44,54,76,0.8)', align: 'left', halo: false, weight: 600 }); }
          const h = ht(age), hp = h * ppc;
          person(ctx, PX, gy, age, hp, t);
          /* cursorul metrului se sprijină pe creștet */
          ctx.strokeStyle = 'rgba(31,138,84,0.9)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(RX + 46, gy - hp); ctx.lineTo(LX - 52, gy - hp); ctx.stroke(); ctx.setLineDash([]);
          const cg = ctx.createLinearGradient(0, gy - hp - 9, 0, gy - hp); cg.addColorStop(0, '#f7dfa2'); cg.addColorStop(1, '#c99e4e'); ctx.fillStyle = cg; A.roundRectPath(ctx, RX - 6, gy - hp - 9, 58, 9, 3); ctx.fill(); ctx.strokeStyle = A.ink('#d8b060'); ctx.lineWidth = 1.3; ctx.stroke();
          A.label(ctx, Math.round(h) + ' cm', LX, gy - hp, { size: fsz(18), color: '#b0ffcc', bg: A.LABEL_BG });
          /* fișa */
          const cx0 = tall ? 20 : 30, cy0 = tall ? 8 : 80, cw = tall ? 560 : 320, rh = tall ? Math.max(34, fsz(17) * 1.5) : 42, f1 = fsz(17);
          const ch = (tall ? 62 : 70) + 5 * rh + (tall ? 0 : 20);
          A.panel(ctx, cx0, cy0, cw, ch, { r: 16 });
          A.text(ctx, plain(ms[1]), cx0 + cw / 2, cy0 + (tall ? 30 : 35), { size: fsz(22), color: '#ffe08a' });
          const bones = age < 1 ? 300 : age < 18 ? Math.round(lerp(300, 206, clamp(age / 18, 0, 1))) : 206;
          const teeth = age < 0.5 ? 0 : age < 3 ? Math.round(lerp(1, 20, (age - 0.5) / 2.5)) : age < 6 ? 20 : age < 13 ? '20 → 28 (se schimbă)' : age < 21 ? 28 : 32;
          [['Înălțime', Math.round(h) + ' cm'], ['Oase', '~' + bones], ['Dinți', String(teeth)], ['Greutate', '~' + Math.round(age < 1 ? 3.5 + age * 6 : age < 18 ? 9 + age * 3.4 : age < 60 ? 70 : 68) + ' kg'], ['Bătăi ale inimii', (age < 1 ? 130 : age < 6 ? 105 : age < 12 ? 90 : 72) + ' pe minut']].forEach(([a, b], i) => {
            const yy = cy0 + (tall ? 72 : 85) + i * rh, is = f1 * 0.52;
            ctx.save(); ctx.translate(cx0 + 20 + is, yy); if (i === 4) { const bpm = age < 1 ? 130 : age < 6 ? 105 : age < 12 ? 90 : 72, k = 1 + 0.12 * Math.pow(Math.max(0, Math.sin(t * bpm / 60 * TAU)), 6); ctx.scale(k, k); } ICON[i](ctx, is); ctx.restore();
            A.text(ctx, a, cx0 + 28 + is * 2.4, yy, { size: f1, align: 'left' }); A.text(ctx, b, cx0 + cw - 20, yy, { size: f1, align: 'right', color: '#b0ffcc' });
          });
          const note = 'Capul unui bebeluș e 1/4 din corp; la adult e doar 1/8!';
          if (tall) A.label(ctx, 'La bebeluș capul e 1/4 din corp, la adult 1/8', 300, gy + 24, { size: fsz(12), bg: A.LABEL_BG });
          else A.label(ctx, note, cx0 + cw / 2, cy0 + ch + 34, { size: fsz(13), bg: A.LABEL_BG });
          ctx.restore();
        }
      };
    }
  });
})();
