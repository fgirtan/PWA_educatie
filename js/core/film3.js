/* ============================================================
   FILM3 — filmele randate (documentar/u), desenate în canvasul modulului.
   const f = Art.film('eruptie'); f.desen(ctx, x, y, w, h, { fx, fy, zoom, viteza, a }) → [x, y, w, h] al cadrului întreg, sau null până se încarcă.
   Filmul se reia lin: ultimele clipe se topesc în primul cadru. f.stop() la închiderea modulului.
   ============================================================ */
(function () {
  const A = window.Art; if (!A) return; const TOP = 0.7;
  A.film = function (nume) {
    const V = [0, 1].map(() => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); return v; });
    let cur = 0, url = null, mort = false, ultim = 0, ceas = 0;
    const f = { gata: false, nu: false };
    if (!A.REAL) f.nu = true;
    else fetch('documentar/u/' + nume + '.mp4').then((r) => { if (!r.ok) throw Error(r.status); return r.blob(); }).then((b) => { if (mort) return; url = URL.createObjectURL(b); V.forEach((v) => { v.src = url; }); V[0].onloadeddata = () => { f.gata = true; }; V[0].onerror = () => { f.nu = true; }; }).catch(() => { f.nu = true; });
    const porneste = (v, r) => { if (v.playbackRate !== r) v.playbackRate = r; if (v.paused) v.play().catch(() => { }); };
    f.desen = function (ctx, x, y, w, h, o) {
      if (!f.gata || mort) return null; o = o || {}; const a = V[cur], b = V[1 - cur], D = a.duration || 5, vit = o.viteza === undefined ? 1 : o.viteza; ultim = performance.now();
      if (!ceas) ceas = setInterval(() => { if (performance.now() - ultim > 400) V.forEach((v) => v.pause()); }, 300);      /* nu se mai desenează → stă */
      if (vit < 0.05) V.forEach((v) => v.pause()); else { porneste(a, Math.max(0.1, Math.min(3, vit))); }
      const s = (o.tot ? h / 1080 : Math.max(w / 1920, h / 1080)) * (o.zoom || 1), W = 1920 * s, H = 1080 * s, fx = o.fx === undefined ? 0.5 : o.fx, fy = o.fy === undefined ? 0.5 : o.fy;
      const X = W < w ? Math.max(x + w - W, x + w * (o.ax === undefined ? 0.5 : o.ax) - fx * W) : Math.min(x, Math.max(x + w - W, x + w * (o.ax === undefined ? 0.5 : o.ax) - fx * W)), Y = Math.min(y, Math.max(y + h - H, y + h * (o.ay === undefined ? 0.5 : o.ay) - fy * H)), al = o.a === undefined ? 1 : o.a;
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.imageSmoothingQuality = 'high'; const g0 = ctx.globalAlpha; ctx.globalAlpha = g0 * al; 
      /* ecran foarte lat: marginile se continuă în oglindă */
      const pune = (v) => { ctx.drawImage(v, X, Y, W, H); if (W >= w) return; for (const d of [-1, 1]) if (d < 0 ? X > x : X + W < x + w) { ctx.save(); ctx.translate(d < 0 ? X + 1 : X + W - 1, 0); ctx.scale(-1, 1); ctx.drawImage(v, d < 0 ? 0 : -W, Y, W, H); ctx.restore(); } };
      pune(a);
      const rest = D - a.currentTime;
      if (rest < TOP && vit >= 0.05 && b.readyState >= 2) { porneste(b, a.playbackRate); ctx.globalAlpha = g0 * al * Math.min(1, Math.max(0, 1 - rest / TOP)); pune(b); if (rest < 0.06 || a.ended) { a.pause(); a.currentTime = 0; cur = 1 - cur; } }
      ctx.restore(); return [X, Y, W, H];
    };
    f.inceput = () => { V.forEach((v) => { v.pause(); try { v.currentTime = 0; } catch (e) { } }); cur = 0; };
    f.stop = () => { mort = true; clearInterval(ceas); V.forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); }); if (url) URL.revokeObjectURL(url); };
    return f;
  };
})();
