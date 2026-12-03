/* Modul: Internetul — drumul unui mesaj până la bunica */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp, sh = A.shade;
  const KIND = { msg: ['💬', 'un mesaj', 6, '#7dffb0'], photo: ['🖼️', 'o poză', 18, '#ffcf4a'], video: ['📹', 'un apel video', 40, '#ff8ac0'] };
  const GY = 440;                                   // linia solului (în desenul de 1000×600)
  const rr = (ctx, x, y, w, h, r) => A.roundRectPath(ctx, x, y, w, h, r);
  /* umple + contur (conturul = culoarea, mai închisă) */
  function fillH(ctx, x0, x1, col, hi, lo) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, sh(col, hi === undefined ? 0.18 : hi)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, lo === undefined ? -0.22 : lo)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.ink(col); ctx.lineWidth = 1.3; ctx.stroke(); }
  function fillV(ctx, y0, y1, col, hi, lo) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, sh(col, hi === undefined ? 0.2 : hi)); g.addColorStop(1, sh(col, lo === undefined ? -0.25 : lo)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.ink(col); ctx.lineWidth = 1.3; ctx.stroke(); }

  /* ---------- drumurile pachetelor (aceleași puncte desenează și cablurile) ---------- */
  const TAB = [124, 385], ROUTER = [213, 377], RACK = [482, 392], DISH = [528, 316], SAT = [590, 74], TOP = [820, 226], TDISH = [829, 262], GPHONE = [900, 377];
  const CITY = [[226, 389], [231, 420], [238, 456], [262, 486], [330, 492], [420, 492], [452, 478], [466, 440], RACK];
  const SEA = [RACK, [528, 418], [548, 452], [576, 478], [612, 500], [662, 552], [735, 552], [784, 500], [806, 470], [820, 438]];
  const R_CABLE = [TAB, ROUTER].concat(CITY, SEA.slice(1), [[820, 330], TOP, GPHONE]);
  const R_SAT = [TAB, ROUTER].concat(CITY, [DISH, SAT, TDISH, TOP, GPHONE]);

  /* ---------- obiecte ---------- */
  function house(ctx, x, w, wallH, roofH, wall, roof, o) {
    o = o || {}; const top = GY - wallH;
    A.groundShadow(ctx, x + w / 2 + 6, GY + 2, w * 0.62, 7, 0.28);
    if (o.chimney) { ctx.beginPath(); ctx.rect(x + w * o.chimney, top - roofH - 12, 14, 34); fillH(ctx, x + w * o.chimney, x + w * o.chimney + 14, '#a8644a'); }
    ctx.beginPath(); ctx.rect(x, top, w, wallH); fillH(ctx, x, x + w, wall, 0.14, -0.16);
    ctx.fillStyle = 'rgba(40,30,20,0.16)'; ctx.fillRect(x, top, w, 7);                 // umbra streșinii
    ctx.beginPath(); ctx.rect(x - 2, GY - 9, w + 4, 9); fillH(ctx, x, x + w, '#8f8a84', 0.1, -0.2);
    ctx.beginPath(); ctx.moveTo(x - 12, top + 2); ctx.lineTo(x + 16, top - roofH); ctx.lineTo(x + w - 16, top - roofH); ctx.lineTo(x + w + 12, top + 2); ctx.closePath(); fillV(ctx, top - roofH, top, roof, 0.22, -0.2);
    ctx.strokeStyle = A.rgba(sh(roof, -0.5), 0.35); ctx.lineWidth = 1; for (let i = 1; i < 5; i++) { const yy = top - roofH + roofH * i / 5, k = i / 5; ctx.beginPath(); ctx.moveTo(x + 16 - 28 * k, yy); ctx.lineTo(x + w - 16 + 28 * k, yy); ctx.stroke(); }
  }
  function door(ctx, x, w, h, col) {
    ctx.beginPath(); ctx.rect(x - 3, GY - h - 12, w + 6, h + 3); fillH(ctx, x, x + w, '#f1ece2', 0.05, -0.12);
    rr(ctx, x, GY - h - 9, w, h, 3); fillH(ctx, x, x + w, col, 0.16, -0.2);
    ctx.strokeStyle = A.rgba(sh(col, -0.5), 0.5); ctx.lineWidth = 1; ctx.strokeRect(x + 5, GY - h - 3, w - 10, h * 0.4); ctx.strokeRect(x + 5, GY - h * 0.5 - 3, w - 10, h * 0.4);
    ctx.fillStyle = '#e8c860'; ctx.beginPath(); ctx.arc(x + w - 6, GY - h * 0.5 - 9, 2.2, 0, TAU); ctx.fill();
  }
  function win(ctx, x, y, w, h, warm) {
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 2); fillH(ctx, x, x + w, '#f4f0e8', 0.05, -0.12);
    const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, warm ? '#ffe9b8' : '#bfe0f4'); g.addColorStop(1, warm ? '#f2c680' : '#7fb0d4'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#8a8478'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
  }
  function mullion(ctx, x, y, w, h) { ctx.strokeStyle = '#f4f0e8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + w * 0.4, y + 2); ctx.lineTo(x + 2, y + h * 0.6); ctx.fill(); }
  function router(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = '#3a4150'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-11, 2); ctx.lineTo(-15, -17); ctx.moveTo(11, 2); ctx.lineTo(15, -17); ctx.stroke();
    rr(ctx, -17, 1, 34, 11, 3.5); fillV(ctx, 1, 12, '#f2f4f8', 0.1, -0.22);
    for (let i = 0; i < 4; i++) { const on = i === 0 || Math.sin(t * (5 + i * 2.3) + i) > -0.2; ctx.fillStyle = on ? (i === 0 ? '#4ad06a' : '#5ad0ff') : '#9aa6b4'; ctx.beginPath(); ctx.arc(-9 + i * 6, 6.5, 1.5, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function cabinet(ctx, x) {
    A.groundShadow(ctx, x + 4, GY + 2, 30, 5, 0.3);
    ctx.beginPath(); ctx.rect(x - 24, GY - 5, 48, 5); fillH(ctx, x - 24, x + 24, '#8a8f98');
    rr(ctx, x - 21, GY - 62, 42, 58, 3); fillH(ctx, x - 21, x + 21, '#8fa398', 0.2, -0.25);
    ctx.beginPath(); ctx.moveTo(x - 24, GY - 61); ctx.lineTo(x - 20, GY - 67); ctx.lineTo(x + 20, GY - 67); ctx.lineTo(x + 24, GY - 61); ctx.closePath(); fillV(ctx, GY - 67, GY - 61, '#a9b8ae');
    ctx.strokeStyle = 'rgba(40,60,50,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, GY - 58); ctx.lineTo(x, GY - 7); ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 16, GY - 52 + i * 4); ctx.lineTo(x - 5, GY - 52 + i * 4); ctx.moveTo(x + 5, GY - 52 + i * 4); ctx.lineTo(x + 16, GY - 52 + i * 4); ctx.stroke(); }
    ctx.fillStyle = '#3a4a44'; ctx.fillRect(x + 3, GY - 32, 2.5, 8);
    /* semnul de fibră optică: un mic disc galben */
    ctx.fillStyle = '#f2c84a'; ctx.beginPath(); ctx.arc(x - 10, GY - 22, 4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a6a1a'; ctx.stroke();
  }
  function dataCenter(ctx, t, busy) {
    const x = 418, w = 150, top = GY - 112;
    A.groundShadow(ctx, x + w / 2 + 8, GY + 2, w * 0.6, 8, 0.28);
    /* aparate de răcire și antena parabolică de pe acoperiș */
    for (const ax of [x + 14, x + 46]) { rr(ctx, ax, top - 17, 26, 17, 2); fillH(ctx, ax, ax + 26, '#b9c2cc'); ctx.strokeStyle = 'rgba(60,70,84,0.6)'; ctx.lineWidth = 1; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(ax + 4, top - 13 + i * 3.4); ctx.lineTo(ax + 22, top - 13 + i * 3.4); ctx.stroke(); } }
    ctx.strokeStyle = '#5b6577'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(DISH[0] - 6, top); ctx.lineTo(DISH[0] - 2, DISH[1] + 8); ctx.stroke();
    ctx.save(); ctx.translate(DISH[0], DISH[1]); ctx.rotate(0.28);
    ctx.beginPath(); ctx.ellipse(0, 4, 21, 9, 0, 0, Math.PI); ctx.closePath(); fillV(ctx, 0, 13, '#dfe4ea', 0.2, -0.3);
    ctx.beginPath(); ctx.ellipse(0, 4, 21, 5, 0, 0, TAU); fillV(ctx, -1, 9, '#f6f8fa', 0.05, -0.18);
    ctx.strokeStyle = '#5b6577'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(0, -14); ctx.lineTo(12, 4); ctx.stroke(); ctx.fillStyle = '#3a4150'; ctx.beginPath(); ctx.arc(0, -14, 2.6, 0, TAU); ctx.fill();
    ctx.restore();
    /* clădirea */
    ctx.beginPath(); ctx.rect(x, top, w, 112); fillH(ctx, x, x + w, '#c9d1da', 0.16, -0.2);
    ctx.beginPath(); ctx.rect(x - 5, top - 5, w + 10, 9); fillH(ctx, x, x + w, '#9fa9b6', 0.2, -0.22);
    ctx.beginPath(); ctx.rect(x - 2, GY - 8, w + 4, 8); fillH(ctx, x, x + w, '#8a8f98', 0.1, -0.2);
    ctx.fillStyle = '#3f76c8'; ctx.fillRect(x + 1, top + 10, w - 2, 5);
    /* sala serverelor, văzută printr-un perete de sticlă */
    const ix = x + 12, iy = top + 24, iw = w - 24, ih = 72;
    rr(ctx, ix - 3, iy - 3, iw + 6, ih + 6, 2); fillH(ctx, ix, ix + iw, '#eef1f5', 0.05, -0.15);
    const g = ctx.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, '#1d2740'); g.addColorStop(1, '#2c3a5c'); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = '#46526e'; ctx.fillRect(ix, iy + ih - 6, iw, 6);
    const n = 4, rw = 24, gap = (iw - n * rw) / (n + 1);
    for (let k = 0; k < n; k++) {
      const rx = ix + gap + k * (rw + gap), ry = iy + 8, rh = ih - 14;
      rr(ctx, rx, ry, rw, rh, 2); fillH(ctx, rx, rx + rw, '#39414f', 0.25, -0.3);
      for (let j = 0; j < 7; j++) {
        const yy = ry + 4 + j * (rh - 6) / 7; ctx.fillStyle = '#1a1f2a'; ctx.fillRect(rx + 2.5, yy, rw - 5, 5.2);
        for (let i = 0; i < 3; i++) { const s = Math.sin(t * (busy ? 9 : 2.2) * (0.6 + ((k * 7 + j * 3 + i * 5) % 7) * 0.13) + k * 2.1 + j * 1.3 + i * 4.7); ctx.fillStyle = s > 0.1 ? (i === 2 ? '#ffb43d' : '#4ade80') : '#2a4a3a'; ctx.fillRect(rx + 5 + i * 3.6, yy + 1.6, 2, 2); }
        ctx.fillStyle = '#5b6577'; ctx.fillRect(rx + rw - 9, yy + 2, 5, 1.2);
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + iw * 0.45, iy); ctx.lineTo(ix + iw * 0.15, iy + ih); ctx.lineTo(ix, iy + ih); ctx.fill();
    ctx.strokeStyle = '#eef1f5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ix + iw / 2, iy); ctx.lineTo(ix + iw / 2, iy + ih); ctx.stroke();
  }
  function tower(ctx, x, top) {
    const H = GY - top, bw = 46, tw = 9;
    A.groundShadow(ctx, x + 4, GY + 2, 34, 6, 0.3);
    ctx.beginPath(); ctx.rect(x - 28, GY - 5, 56, 5); fillH(ctx, x - 28, x + 28, '#9a9fa8');
    const L = (u) => lerp(x - bw / 2, x - tw / 2, u), R = (u) => lerp(x + bw / 2, x + tw / 2, u), Y = (u) => lerp(GY - 4, top + 22, u);
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#7b8494'; ctx.lineWidth = 1.5; ctx.beginPath();
    const n = 7; for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n; ctx.moveTo(L(u0), Y(u0)); ctx.lineTo(R(u1), Y(u1)); ctx.moveTo(R(u0), Y(u0)); ctx.lineTo(L(u1), Y(u1)); ctx.moveTo(L(u1), Y(u1)); ctx.lineTo(R(u1), Y(u1)); }
    ctx.stroke();
    ctx.lineWidth = 3.2; ctx.strokeStyle = '#4e5566'; ctx.beginPath(); ctx.moveTo(L(0), Y(0)); ctx.lineTo(L(1), Y(1)); ctx.stroke();
    ctx.strokeStyle = '#3d4352'; ctx.beginPath(); ctx.moveTo(R(0), Y(0)); ctx.lineTo(R(1), Y(1)); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L(0) - 1, Y(0)); ctx.lineTo(L(1) - 1, Y(1)); ctx.stroke();
    ctx.strokeStyle = '#5b6272'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, Y(1)); ctx.lineTo(x, top - 10); ctx.stroke();
    ctx.restore();
    for (const d of [-1, 0, 1]) { const ax = x + d * 9 - 3.2; rr(ctx, ax, top - 4, 6.4, 28, 2.4); fillH(ctx, ax, ax + 6.4, '#eef0f4', 0.05, -0.28); }
    /* antena parabolică (legătura cu satelitul) */
    ctx.save(); ctx.translate(TDISH[0], TDISH[1]); ctx.rotate(-0.5);
    ctx.beginPath(); ctx.ellipse(0, 3, 13, 6, 0, 0, Math.PI); ctx.closePath(); fillV(ctx, 0, 9, '#dfe4ea', 0.2, -0.3);
    ctx.beginPath(); ctx.ellipse(0, 3, 13, 3.4, 0, 0, TAU); fillV(ctx, 0, 6, '#f6f8fa', 0.05, -0.18);
    ctx.strokeStyle = '#5b6577'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-7, 3); ctx.lineTo(0, -8); ctx.lineTo(7, 3); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#d93a3a'; ctx.beginPath(); ctx.arc(x, top - 12, 3, 0, TAU); ctx.fill();
  }
  function satellite(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 0.6) * 3); ctx.rotate(-0.18 + Math.sin(t * 0.4) * 0.03);
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#8a93a2'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(s * 13, 0); ctx.lineTo(s * 22, 0); ctx.stroke();
      const px = s > 0 ? 22 : -68; ctx.beginPath(); ctx.rect(px, -13, 46, 26); const g = ctx.createLinearGradient(px, -13, px + 46, 13); g.addColorStop(0, '#4a78d0'); g.addColorStop(0.5, '#27488f'); g.addColorStop(1, '#1b3470'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#c9d2e0'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(210,225,250,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (let i = 1; i < 6; i++) { ctx.moveTo(px + i * 46 / 6, -13); ctx.lineTo(px + i * 46 / 6, 13); } ctx.moveTo(px, 0); ctx.lineTo(px + 46, 0); ctx.stroke();
    }
    rr(ctx, -14, -17, 28, 34, 4); fillH(ctx, -14, 14, '#e3b54a', 0.35, -0.35);
    ctx.strokeStyle = 'rgba(120,80,10,0.4)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(14, -8); ctx.moveTo(-14, 6); ctx.lineTo(14, 3); ctx.moveTo(-3, -17); ctx.lineTo(-5, 17); ctx.stroke();
    /* antena, îndreptată spre Pământ */
    ctx.strokeStyle = '#6a7384'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 17); ctx.lineTo(0, 24); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 24, 13, 7, 0, Math.PI, TAU); ctx.closePath(); fillV(ctx, 17, 24, '#e8ecf2', 0.1, -0.3);
    ctx.beginPath(); ctx.ellipse(0, 24, 13, 3.2, 0, 0, TAU); fillV(ctx, 21, 27, '#f8fafc', 0, -0.2);
    ctx.strokeStyle = '#6a7384'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-7, 24); ctx.lineTo(0, 34); ctx.lineTo(7, 24); ctx.stroke();
    ctx.restore();
  }
  /* fronturi de undă radio care pleacă din (x,y) în direcția a */
  function waves(ctx, x, y, a, t, col, n, reach) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 2.2;
    for (let i = 0; i < n; i++) { const k = ((t * 0.55 + i / n) % 1); ctx.strokeStyle = A.rgba(col, 0.75 * Math.sin(k * Math.PI)); ctx.beginPath(); ctx.arc(x, y, 8 + k * reach, a - 0.55, a + 0.55); ctx.stroke(); }
    ctx.restore();
  }
  function envelope(ctx, x, y, col, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -11, -7.5, 22, 15, 2.5); const g = ctx.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, sh(col, 0.45)); g.addColorStop(1, col); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = A.ink(col); ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, -6.5); ctx.lineTo(0, 1.5); ctx.lineTo(10, -6.5); ctx.stroke();
    ctx.restore();
  }
  /* ce a sosit la bunica: un balon cu mesajul / poza, desenate */
  function arrived(ctx, x, y, kind, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-8, 22); ctx.lineTo(-14, 36); ctx.lineTo(4, 22); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
    rr(ctx, -30, -24, 60, 47, 9); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#6a7690'; ctx.lineWidth = 1.5; ctx.stroke();
    if (kind === 'photo') {
      ctx.save(); rr(ctx, -23, -17, 46, 33, 3); ctx.clip();
      const g = ctx.createLinearGradient(0, -17, 0, 16); g.addColorStop(0, '#6ab0ee'); g.addColorStop(1, '#d6ecfb'); ctx.fillStyle = g; ctx.fillRect(-23, -17, 46, 33);
      ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(12, -7, 5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6a9a56'; ctx.beginPath(); ctx.moveTo(-23, 16); ctx.quadraticCurveTo(-8, -6, 6, 8); ctx.quadraticCurveTo(14, 2, 23, 10); ctx.lineTo(23, 16); ctx.fill();
      ctx.restore(); ctx.strokeStyle = '#8a93a2'; ctx.lineWidth = 1; rr(ctx, -23, -17, 46, 33, 3); ctx.stroke();
    } else {
      ctx.strokeStyle = '#4a8a64'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      [[-19, -11, 17], [-19, 0, 19], [-19, 11, 4]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, b); ctx.stroke(); });
    }
    ctx.restore();
  }
  /* ecran cu apel video: chipul celuilalt */
  function videoBubble(ctx, x, y, t, who) {
    ctx.save(); ctx.translate(x, y);
    rr(ctx, -27, -31, 54, 60, 8); ctx.fillStyle = '#20283c'; ctx.fill(); ctx.strokeStyle = '#0e1320'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save(); rr(ctx, -23, -27, 46, 52, 5); ctx.clip();
    const g = ctx.createLinearGradient(0, -27, 0, 25); g.addColorStop(0, who === 'kid' ? '#bfe0f4' : '#f4e3c4'); g.addColorStop(1, who === 'kid' ? '#8fbfe0' : '#e0c49a'); ctx.fillStyle = g; ctx.fillRect(-23, -27, 46, 52);
    if (who === 'kid') { ctx.fillStyle = '#3f8fd8'; ctx.beginPath(); ctx.ellipse(0, 30, 21, 14, 0, 0, TAU); ctx.fill(); window.People.head(ctx, 0, -1, 17, t, { age: 'child', hairStyle: 'short', hair: '#5a3824', mouth: 'smile', seed: 2 }); }
    else { ctx.fillStyle = '#9a5fb0'; ctx.beginPath(); ctx.ellipse(0, 31, 22, 14, 0, 0, TAU); ctx.fill(); window.People.head(ctx, 0, -1, 17, t, { age: 'elder', hairStyle: 'bun', hair: '#d9d9de', glasses: true, mouth: 'smile', seed: 7 }); }
    ctx.restore();
    ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(17, -21, 3, 0, TAU); ctx.fill();
    ctx.restore();
  }

  defineModule({
    id: 'internet', title: 'Internetul', sub: 'Cum ajunge un mesaj de la tine la bunica',
    start: function (api) {
      const ctx = api.ctx; let packets = [], kind = 'msg', sent = 0, got = 0, stream = false, slow = true;
      const r = api.row('');
      api.button(r, '💬 Trimite un mesaj', () => send('msg'));
      api.button(r, '🖼️ Trimite o poză', () => send('photo'));
      const bv = api.button(r, '📹 Apel video', () => { stream = !stream; bv.classList.toggle('on', stream); kind = 'video'; api.say('La un <b>apel video</b>, telefonul trimite fără oprire <b>zeci de imagini pe secundă</b>, fiecare tăiată în pachete. Ele zboară încontinuu, așa că bunica te vede în direct!'); });
      const bs = api.button(r, '🐢 Încetinit', () => { slow = !slow; bs.classList.toggle('on', slow); }); bs.classList.add('on');
      function send(k) { kind = k; sent = KIND[k][2]; got = 0; const n = KIND[k][2]; for (let i = 0; i < n; i++) packets.push({ u: -i * 0.035, route: i % 2, k: k, id: i }); api.say(k === 'msg' ? 'Mesajul tău e transformat în <b>cifre (0 și 1)</b> și tăiat în <b>pachete mici</b>, ca niște plicuri. Fiecare pachet are scrisă adresa bunicii. Ele pot merge pe drumuri diferite și se adună la loc pe telefonul ei!' : 'O poză e mult mai mare decât un mesaj, așa că e tăiată în <b>mult mai multe pachete</b>.'); }
      api.say('Internetul e o <b>rețea uriașă</b> de calculatoare legate între ele prin cabluri, unde radio și sateliți. Apasă <b>Trimite un mesaj</b> și urmărește drumul lui!');
      const routes = [R_CABLE, R_SAT].map((p) => A.pathSampler(p, false, 40));
      let vt = 0, pop = 0, vid = 0;

      /* peisajul: dealuri îndepărtate, iarbă, sol în secțiune, marea cu adâncime */
      function land(t) {
        const X0 = -1600, X1 = 2600;
        /* dealuri îndepărtate, desaturate */
        ctx.fillStyle = '#a9bfd2'; ctx.beginPath(); ctx.moveTo(X0, GY); for (let x = X0; x <= X1; x += 60) ctx.lineTo(x, GY - 62 - 26 * Math.sin(x * 0.006 + 1) - 12 * Math.sin(x * 0.017)); ctx.lineTo(X1, GY); ctx.fill();
        ctx.fillStyle = '#8fb09a'; ctx.beginPath(); ctx.moveTo(X0, GY); for (let x = X0; x <= X1; x += 50) ctx.lineTo(x, GY - 26 - 16 * Math.sin(x * 0.009 + 4) - 7 * Math.sin(x * 0.023 + 2)); ctx.lineTo(X1, GY); ctx.fill();
        /* solul în secțiune */
        const sg = ctx.createLinearGradient(0, GY, 0, GY + 260); sg.addColorStop(0, '#8a6442'); sg.addColorStop(0.35, '#74523a'); sg.addColorStop(1, '#4e3a2c'); ctx.fillStyle = sg; ctx.fillRect(X0, GY, X1 - X0, 1400);
        ctx.strokeStyle = 'rgba(50,34,22,0.3)'; ctx.lineWidth = 2; for (const [yy, ph] of [[505, 0], [575, 2], [660, 4]]) { ctx.beginPath(); for (let x = X0; x <= X1; x += 80) { const y = yy + 7 * Math.sin(x * 0.008 + ph); x === X0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
        ctx.fillStyle = 'rgba(205,190,165,0.5)'; for (let i = 0; i < 46; i++) { const x = X0 + ((i * 397) % (X1 - X0)), y = GY + 28 + ((i * 131) % 220); ctx.beginPath(); ctx.ellipse(x, y, 4 + (i % 4) * 1.6, 2.6 + (i % 3), (i % 5) * 0.4, 0, TAU); ctx.fill(); }
        /* marea: bazinul și apa */
        const bed = [[566, GY], [588, 462], [620, 508], [662, 560], [735, 560], [782, 508], [806, 462], [816, GY]];
        ctx.save(); ctx.beginPath(); ctx.moveTo(566, GY); A.smoothPath(ctx, bed, false); ctx.closePath();
        const wg = ctx.createLinearGradient(0, GY, 0, 562); wg.addColorStop(0, '#5fb6e4'); wg.addColorStop(0.45, '#2f84c4'); wg.addColorStop(1, '#174f8a'); ctx.fillStyle = wg; ctx.fill(); ctx.clip();
        /* raze de lumină blânde și valuri la suprafață */
        ctx.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(610 + i * 62, GY); ctx.lineTo(634 + i * 62, GY); ctx.lineTo(606 + i * 62, 560); ctx.lineTo(590 + i * 62, 560); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 560; x <= 822; x += 6) { const y = GY + 2.2 + 1.6 * Math.sin(x * 0.11 + t * 1.6); x === 560 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = 'rgba(40,28,18,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); A.smoothPath(ctx, bed, false); ctx.stroke();
        /* nisip pe fund */
        ctx.strokeStyle = '#d9c08a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); A.smoothPath(ctx, bed.slice(2, 6).map((p) => [p[0], p[1] - 1]), false); ctx.stroke(); ctx.lineCap = 'butt';
        /* iarba (două maluri) */
        for (const [a, b] of [[X0, 568], [814, X1]]) {
          const gg = ctx.createLinearGradient(0, GY - 14, 0, GY + 9); gg.addColorStop(0, '#8fc46a'); gg.addColorStop(1, '#5c9648'); ctx.fillStyle = gg; ctx.fillRect(a, GY - 14, b - a, 22);
          ctx.fillStyle = '#467a3a'; ctx.fillRect(a, GY + 6, b - a, 3);
        }
        ctx.strokeStyle = 'rgba(60,110,50,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 90; i++) { const x = X0 + ((i * 211) % (X1 - X0)); if (x > 560 && x < 822) continue; const y = GY - 9 + (i % 4) * 4; ctx.moveTo(x - 3, y); ctx.lineTo(x - 4, y - 5); ctx.moveTo(x, y); ctx.lineTo(x, y - 6); ctx.moveTo(x + 3, y); ctx.lineTo(x + 4, y - 5); } ctx.stroke();
      }

      return {
        frame: function (dt, t) {
          A.scene(ctx, api.W, api.H, 'day');
          const v = window.Fit(api, 1000, 600), fsz = (px) => Math.max(px, 12 / v.k), F = fsz(14), LB = A.LABEL_BG; ctx.save(); v.apply(ctx);
          const sp = slow ? 0.14 : 0.9; vt += dt;
          A.cloud(ctx, 150 + Math.sin(t * 0.05) * 20, 90, 34, 0.85); A.cloud(ctx, 400 + Math.sin(t * 0.04 + 2) * 20, 150, 24, 0.75); A.cloud(ctx, 960 + Math.sin(t * 0.045 + 4) * 20, 120, 30, 0.8);
          land(t);
          /* cablurile: fibra din oraș (îngropată) și cablul gros de pe fundul mării */
          A.tube(ctx, CITY, 5, '#f0a232');
          A.tube(ctx, SEA, 7, '#30343e', { gloss: 0.2 });
          ctx.strokeStyle = 'rgba(255,190,80,0.9)'; ctx.lineWidth = 1.6; ctx.setLineDash([7, 9]); ctx.beginPath(); A.smoothPath(ctx, SEA, false); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = '#30343e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(820, 438); ctx.lineTo(820, GY - 4); ctx.stroke();
          /* legăturile radio (prin aer), discrete */
          ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 8]); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(DISH[0], DISH[1] - 12); ctx.lineTo(SAT[0] - 2, SAT[1] + 36); ctx.moveTo(SAT[0] + 6, SAT[1] + 36); ctx.lineTo(TDISH[0], TDISH[1] - 8); ctx.stroke(); ctx.restore();

          /* casa copilului, cu routerul la fereastră */
          house(ctx, 150, 150, 124, 52, '#f0dcb4', '#b8553e', { chimney: 0.7 });
          door(ctx, 248, 38, 88, '#7a5236');
          win(ctx, 172, GY - 100, 60, 52, true); mullion(ctx, 172, GY - 100, 60, 52);
          ctx.fillStyle = '#c9a070'; ctx.fillRect(172, ROUTER[1] + 12, 60, 3); router(ctx, ROUTER[0], ROUTER[1] + 1, t);
          waves(ctx, ROUTER[0], ROUTER[1] - 6, Math.atan2(TAB[1] - ROUTER[1], TAB[0] - ROUTER[0]), t, '#2f7fe0', 3, 60);
          /* dulapul de stradă cu fibra orașului */
          cabinet(ctx, 330);
          ctx.strokeStyle = '#f0a232'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(330, 490); ctx.lineTo(330, GY + 6); ctx.stroke();
          window.Creatures.draw('tree', ctx, 388, GY - 2, 78, t, { seed: 3 });
          dataCenter(ctx, t, packets.length > 0);
          waves(ctx, DISH[0] + 2, DISH[1] - 14, -Math.PI / 2 + 0.25, t, '#ffffff', 2, 34);
          satellite(ctx, SAT[0], SAT[1], t);
          /* malul bunicii: antena de telefonie și casa */
          house(ctx, 862, 150, 118, 48, '#e6e9d8', '#5f7a94', { chimney: 0.25 });
          door(ctx, 952, 38, 88, '#3f6a5a'); win(ctx, 880, GY - 94, 48, 48, false); mullion(ctx, 880, GY - 94, 48, 48);
          tower(ctx, 820, TOP[1]);
          waves(ctx, TOP[0], TOP[1] + 8, Math.atan2(GPHONE[1] - TOP[1], GPHONE[0] - TOP[0]), t, '#2f7fe0', 3, 70);

          /* copilul, pe bancă, cu tableta */
          const sy = GY - 26;
          ctx.strokeStyle = '#6a4a2e'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(66, sy + 4); ctx.lineTo(64, GY - 2); ctx.moveTo(124, sy + 4); ctx.lineTo(126, GY - 2); ctx.stroke(); ctx.lineCap = 'butt';
          rr(ctx, 56, sy, 78, 7, 3); fillV(ctx, sy, sy + 7, '#b98a56', 0.2, -0.25);
          A.groundShadow(ctx, 96, GY, 50, 6, 0.25);
          const kd = window.People.draw(ctx, 92, sy, 94, t, { age: 'child', pose: 'sit', seed: 2, hair: '#5a3824', hairStyle: 'short', shirt: '#3f8fd8', pants: '#3d4a6a', shoes: '#e8e8ee', reachL: [TAB[0] - 6, TAB[1] + 8], reachR: [TAB[0] + 3, TAB[1] + 10], look: [0.6, 0.55], mouth: 'smile' });
          ctx.save(); ctx.translate(TAB[0], TAB[1]); ctx.rotate(-0.42);
          rr(ctx, -12, -16, 24, 32, 3.5); fillH(ctx, -12, 12, '#3a4254', 0.25, -0.3); rr(ctx, -9.5, -13.5, 19, 27, 2); ctx.fillStyle = stream ? '#f4e3c4' : '#9fd0f4'; ctx.fill();
          ctx.restore();
          /* bunica, în fața casei, cu telefonul */
          A.groundShadow(ctx, 922, GY + 1, 34, 5, 0.25);
          window.People.draw(ctx, 922, GY, 128, t, { age: 'elder', flip: true, turn: 0.55, seed: 7, glasses: true, hair: '#d9d9de', hairStyle: 'bun', shirt: '#9a5fb0', sleeve: 'long', skirt: true, pants: '#5a4a72', shoes: '#4a3a34', reachL: [GPHONE[0] + 2, GPHONE[1] + 9], look: [-0.6, 0.35], mouth: 'smile' });
          ctx.save(); ctx.translate(GPHONE[0], GPHONE[1]); ctx.rotate(0.2); rr(ctx, -6, -11, 12, 22, 2.5); fillH(ctx, -6, 6, '#2c3242', 0.3, -0.3); rr(ctx, -4.3, -9, 8.6, 18, 1.5); ctx.fillStyle = stream ? '#bfe0f4' : '#8fd0a8'; ctx.fill(); ctx.restore();

          /* pachetele */
          if (stream && Math.random() < dt * 10) packets.push({ u: 0, route: Math.random() < 0.5 ? 0 : 1, k: 'video', id: 0 });
          for (const p of packets) { p.u += dt * sp; if (p.u >= 1 && !p.done) { p.done = true; if (p.k !== 'video') got++; } if (p.u < 0 || p.done) continue; const q = routes[p.route].at(p.u); envelope(ctx, q.x, q.y - 3, KIND[p.k][3], Math.min(1, p.u * 30, (1 - p.u) * 30) * (1.15 + 0.06 * Math.sin(vt * 6 + p.id))); }
          packets = packets.filter((p) => !p.done || p.k !== 'video');
          if (packets.length > 300) packets.splice(0, packets.length - 300);

          /* apel video: fiecare îl vede pe celălalt */
          vid = A.damp(vid, stream ? 1 : 0, 6, dt);
          if (vid > 0.02) { ctx.save(); ctx.globalAlpha = vid; videoBubble(ctx, 60, GY - 150, t, 'gran'); videoBubble(ctx, 968, GY - 215, t, 'kid'); ctx.restore(); }
          /* ce a sosit la bunica */
          const done = sent > 0 && got >= sent && kind !== 'video'; pop = A.damp(pop, done ? 1 : 0, 7, dt);
          if (pop > 0.02 && !stream) arrived(ctx, 968, GY - 215, kind, pop);

          /* etichete */
          const lab = (s, x, y, tx, ty, al) => A.label(ctx, s, x, y, { size: F, bg: LB, tx: tx, ty: ty, align: al });
          const r1 = GY + 38, r2 = r1 + Math.max(50, F * 1.85), r3 = r2 + Math.max(35, F * 1.55), r4 = r3 + Math.max(27, F * 1.3);
          lab('tu, cu tableta', 6, r1, undefined, undefined, 'left');
          lab('bunica, cu telefonul', 994, r1, undefined, undefined, 'right');
          lab('routerul Wi-Fi', 6, GY - 222, ROUTER[0], ROUTER[1] - 14, 'left');
          lab('cablul din oraș', 330, r2, 330, 494);
          lab('cablu sub mare', 700, r2, 700, 556);
          lab('centrul de date', 470, GY - 172 - F, 470, GY - 118);
          lab('satelit', SAT[0], SAT[1] + 46 + F * 0.9);
          lab('antena de telefonie', 994, TOP[1] - 34 - F, TOP[0] + 4, TOP[1] - 14, 'right');
          /* contorul pachetelor sosite */
          if (sent) { const k = got / sent, pw = F * 11.5, phh = F * 4.2; A.panel(ctx, 8, 14, pw, phh, { r: 12 }); A.text(ctx, 'pachete sosite: ' + got + '/' + sent, 8 + pw / 2, 14 + phh * 0.33, { size: F * 0.95 }); A.meter(ctx, 8 + F, 14 + phh * 0.62, pw - 2 * F, F * 0.8, k, KIND[kind][3]); }
          A.text(ctx, '0110 1001 0111 …', 330, r3, { size: fsz(16), color: 'rgba(160,255,200,0.85)' });
          A.text(ctx, slow ? '(încetinit: în realitate drumul durează mai puțin de o secundă!)' : 'viteză reală: aproape cât lumina', 500, r4, { size: F, color: 'rgba(255,255,255,0.9)' });
          ctx.restore();
        }
      };
    }
  });
})();
