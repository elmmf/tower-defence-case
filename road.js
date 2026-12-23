/* living road: enemies walk their loop, towers shoot, nobody dies. page px of the 1440 design, y starts at 3620 */
window.Road = (() => {
  const cv = document.getElementById('road'), cx = cv.getContext('2d'), Y0 = 3620, W = 1440, H = 2240;
  const img = n => { const i = new Image(); i.src = `a/${n}.webp`; return i; }, ok = i => i.complete && i.naturalWidth;
  const S = {}, need = n => S[n] ||= img(n);
  /* lanes: 2 -> 1 on Vlad's sketch */
  const LANE = [
    [[1262, 5646], [1080, 5652], [820, 5644], [560, 5656], [330, 5646], [206, 5556], [176, 5440], [178, 5390]],
    [[180, 5250], [214, 5160], [360, 5074], [620, 5064], [880, 5076], [1110, 5066], [1244, 4962], [1268, 4850], [1268, 4800]],
    [[1268, 4790], [1262, 4680], [1228, 4585], [1080, 4494], [820, 4484], [560, 4494], [350, 4486], [222, 4420], [196, 4320]]
  ].map(p => {
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, p.length - 1)];
      for (let k = 0; k < 24; k++) { const u = k / 24, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3); o.push([f(0), f(1)]); }
    }
    o.push(p[p.length - 1]); let s = 0; const l = [0];
    for (let i = 1; i < o.length; i++) l.push(s += Math.hypot(o[i][0] - o[i - 1][0], (o[i][1] - o[i - 1][1]) / .6));
    return { o, l, len: s, at(q) { let a = 0, b = l.length - 1; while (b - a > 1) { const m = a + b >> 1; l[m] <= q ? a = m : b = m; } const t = (q - l[a]) / (l[b] - l[a] || 1); return [o[a][0] + (o[b][0] - o[a][0]) * t, o[a][1] + (o[b][1] - o[a][1]) * t, o[b][0] - o[a][0]]; } };
  });
  /* n frames of walk and hit, fps, height of the figure, faces: 1 right, -1 left */
  const KIND = {
    runner: { wk: 24, ht: 12, fps: 12.5, h: 205, dy: 28, v: 92, face: 1, sh: 62 },
    slime: { wk: 18, ht: 9, fps: 9.6, h: 180, dy: 36, v: 62, face: 1, sh: 120 },
    crusher: { wk: 19, ht: 6, fps: 14, h: 330, dy: 44, v: 48, face: -1, sh: 120 }
  };
  const foes = [];
  [[0, 'runner', 3], [1, 'slime', 2], [2, 'crusher', 1]].forEach(([l, k, n]) => { for (let i = 0; i < n; i++) foes.push({ l, k, q: LANE[l].len * (n === 1 ? .22 : (i + .35) / n), t: i * .37, hit: 0, slow: 0, dir: 1 }); });
  const PL = [[[385, 5552, 300], [1048, 5545, 290]], [[232, 4968, 330], [930, 4968, 330]], [[520, 4395, 385], [1215, 4400, 385]]];
  const FX = {
    ballista: { o: [1210, 430], every: 1.25, fly: .26, r: 156, n: 3 }, cannon: { o: [1200, 440], every: 1.7, fly: .6, r: 208, n: 3 },
    flame: { o: [1010, 440], every: 1.7, beam: .62, r: 218, n: 4, bn: 3 }, lightning: { o: [920, 330], every: 1.35, beam: .34, r: 230, n: 4, bn: 4 },
    frost: { every: 2.3 }, totem: { every: 2.2 }
  };
  const CASTLE = [[735, 5432, 240], [560, 4868, 285], [1000, 3985, 400]];
  let fam = 'lightning', guns = [], shots = [], seen = false, last = 0, raf = 0, dirty = [], sc = 1;
  const arm = () => {
    shots = []; guns = []; const sec = fam === 'cannon' ? 'ballista' : 'cannon';
    PL.forEach((p, l) => p.forEach(([x, y, h], i) => {
      const f = i ? sec : fam; if (i && sec === 'cannon') h *= .94;
      const k = h / 1000, m = i ? -1 : 1, o = FX[f].o; guns.push({ f, l, x, y, k, m, ox: o ? x + m * (o[0] - 950) * k : x, oy: o ? y + (o[1] - 1050) * k : y, cd: .3 + l * .25 + i * .55 });
    }));
    for (const f of [fam, sec]) { if (FX[f].n) need('fx_hit_' + f); if (FX[f].beam) need('fx_beam_' + f); }
    need('fx_ball'); need('fx_arrow'); need('fx_muz'); if (fam === 'frost') need('fx_ring_frost'); if (fam === 'totem') need('fx_aura_totem');
  };
  const box = (x, y, w, h) => dirty.push([x - 4, y - 4, w + 8, h + 8]);
  const cell = (i, n, k, x, y, w, h, flip) => {
    if (!ok(i)) return; const fw = i.naturalWidth / n;
    if (flip) { cx.save(); cx.translate(x + w, y); cx.scale(-1, 1); cx.drawImage(i, fw * k, 0, fw, i.naturalHeight, 0, 0, w, h); cx.restore(); } else cx.drawImage(i, fw * k, 0, fw, i.naturalHeight, x, y, w, h);
    box(x, y, w, h);
  };
  const body = f => { const K = KIND[f.k], p = LANE[f.l].at(f.q); return [p[0], p[1] - Y0 + K.dy, K.h]; };
  const harm = (f, slow) => { f.hit = .42; if (slow) f.slow = 1.5; };
  const pick = (g, r) => {
    let b = null, bd = r;
    for (const f of foes) { if (f.l !== g.l || f.q < 70 || f.q > LANE[f.l].len - 70) continue; const [x, y, h] = body(f), dx = x - g.ox, d = Math.hypot(dx, (y - h * .4 - g.oy + Y0) / .8); if (dx * g.m < -70) continue; if (d < bd) { bd = d; b = f; } }
    return b;
  };
  function step(dt) {
    for (const f of foes) {
      const K = KIND[f.k], L = LANE[f.l]; f.hit = Math.max(0, f.hit - dt); f.slow = Math.max(0, f.slow - dt);
      const v = f.slow ? .45 : f.hit ? .5 : 1; f.t += dt * (f.slow ? .5 : 1); f.q += K.v * v * dt; if (f.q >= L.len) { f.q = 0; f.hit = f.slow = 0; }
      const d = L.at(Math.min(f.q + 6, L.len - 1))[2]; if (Math.abs(d) > .8) f.dir = Math.sign(d);
    }
    for (const g of guns) {
      if ((g.cd -= dt * (fam === 'totem' ? 1.6 : 1)) > 0) continue; const F = FX[g.f];
      if (g.f === 'totem') { g.cd = F.every * 1.6; const c = CASTLE[g.l]; shots.push({ kind: 'aura', c, t: 0, T: 1.5 }); continue; }
      const f = pick(g, g.f === 'frost' ? 430 : 560); if (!f) { g.cd = .15; continue; }
      g.cd = F.every;
      if (g.f === 'frost') { shots.push({ kind: 'ring', g, t: 0, T: .9 }); for (const e of foes) if (e.l === g.l) { const [x, y] = body(e); if (Math.hypot(x - g.x, (y - g.y + Y0) / .6) < 460) { harm(e, 1); shots.push({ kind: 'chill', e, t: 0, T: 1.5 }); } } continue; }
      if (F.beam) { shots.push({ kind: 'beam', g, f, t: 0, T: F.beam }); harm(f); shots.push({ kind: 'hit', w: g.f, f, m: g.m, t: 0, T: F.beam + .12 }); }
      else { if (g.f === 'cannon') shots.push({ kind: 'muz', g, t: 0, T: .13 }); shots.push({ kind: 'fly', g, f, t: 0, T: F.fly }); }
    }
    for (const s of [...shots]) { s.t += dt; if (s.kind === 'fly' && s.t >= s.T) { harm(s.f); shots.push({ kind: 'hit', w: s.g.f, f: s.f, m: s.g.m, t: 0, T: .34 }); } }
    shots = shots.filter(s => s.t < s.T);
  }
  function draw() {
    for (const [x, y, w, h] of dirty) cx.clearRect(x, y, w, h); dirty = [];
    if (fam === 'frost') for (const s of shots) if (s.kind === 'ring') { const p = s.t / s.T, w = 1440 * 1.55 * s.g.k * (.55 + .5 * Math.sqrt(p)); cx.globalAlpha = p < .75 ? 1 : (1 - p) * 4; cell(need('fx_ring_frost'), 3, Math.min(2, p * 3 | 0), s.g.x - w / 2, s.g.y - Y0 - 100 * s.g.k - w * .68, w, w); cx.globalAlpha = 1; }
    for (const f of [...foes].sort((a, b) => body(a)[1] - body(b)[1])) {
      const K = KIND[f.k], L = LANE[f.l], [x, y] = body(f), near = Math.min(f.q, L.len - f.q), a = Math.min(1, near / 55), z = .82 + .18 * a, hit = f.hit > 0;
      const i = need((hit ? 'ht_' : 'wk_') + f.k), src = ok(i) ? i : need('wk_' + f.k); if (!ok(src)) continue; const n = src === i && hit ? K.ht : K.wk;
      const k = hit ? Math.min(n - 1, (1 - f.hit / .42) * n | 0) : (f.t * K.fps | 0) % n, w0 = need('wk_' + f.k), q = K.h / (w0.naturalHeight || 1) * z * (K.big || 1), w = src.naturalWidth / n * q, h = src.naturalHeight * q;
      cx.globalAlpha = a * .34; cx.fillStyle = '#1b1040'; cx.beginPath(); cx.ellipse(x + 8, y - K.sh * .2, K.sh * z, K.sh * .26 * z, 0, 0, 7); cx.fill(); box(x - K.sh, y - K.sh * .6, K.sh * 2 + 16, K.sh);
      cx.globalAlpha = a; cell(src, n, k, x - w / 2, y - h, w, h, f.dir !== K.face);
      if (f.hit > .24) { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = a * (f.hit - .24) * 3; cell(src, n, k, x - w / 2, y - h, w, h, f.dir !== K.face); cx.globalCompositeOperation = 'source-over'; }
      cx.globalAlpha = 1;
    }
    for (const s of shots) {
      if (s.kind === 'ring') continue; const p = s.t / s.T, g = s.g;
      if (s.kind === 'aura') { const [x, y, r] = s.c, q = r / 760; cx.globalAlpha = .9 * Math.min(1, p * 6, (1 - p) * 4); cell(need('fx_aura_totem'), 4, Math.min(3, p * 4 | 0), x - 430 * q, y - Y0 - 810 * q, 860 * q, 1100 * q); }
      else if (s.kind === 'chill') { const [x, y] = body(s.e), w = KIND[s.e.k].sh * 3.1; cx.globalAlpha = Math.min(1, (1 - p) * 3) * .9; cell(need('fx_ring_frost'), 3, 1, x - w / 2, y - 14 - w * .68, w, w); }
      else if (s.kind === 'muz') { const r = 400 * g.k; cx.globalAlpha = 1 - p * .5; cell(need('fx_muz'), 1, 0, g.ox + g.m * 90 * g.k - r / 2, g.oy - Y0 - 30 * g.k - r / 2, r, r, g.m < 0); }
      else {
        const [x, y, h] = body(s.f), ty = s.w === 'cannon' || g && g.f === 'cannon' ? y - h * .18 : y - h * .42;
        if (s.kind === 'hit') { const F = FX[s.w], r = F.r * (s.f.k === 'crusher' ? 1.15 : .95); cx.globalAlpha = Math.min(1, (1 - p) * 3.5); cell(need('fx_hit_' + s.w), F.n, Math.min(F.n - 1, p * F.n | 0), x - r / 2, ty - r / 2, r, r, s.m < 0); }
        else {
          const ox = g.ox, oy = g.oy - Y0;
          if (s.kind === 'beam') {
            const i = need('fx_beam_' + g.f), F = FX[g.f]; if (!ok(i)) continue; const d = Math.hypot(x - ox, ty - oy), q = d / 700, v = Math.max(g.k / .8, d / 1450), fw = i.naturalWidth / F.bn;
            cx.save(); cx.translate(ox, oy); cx.rotate(Math.atan2(ty - oy, x - ox)); cx.scale(q, v); cx.globalAlpha = Math.min(1, p * 8, (1 - p) * 5); cx.drawImage(i, fw * ((s.t * 16 | 0) % F.bn), 0, fw, i.naturalHeight, -40, -150, 780, 300); cx.restore();
            const c = 170 * v; box(Math.min(ox, x) - c, Math.min(oy, ty) - c, Math.abs(x - ox) + 2 * c, Math.abs(ty - oy) + 2 * c);
          } else {
            const arc = g.f === 'cannon' ? 130 : 0, at = u => [ox + (x - ox) * u, oy + (ty - oy) * u - arc * 4 * u * (1 - u)], [px, py] = at(p);
            if (arc) { for (let j = 4; j; j--) { const [a, b] = at(Math.max(0, p - j * .055)); cx.globalAlpha = .55 - j * .1; cx.fillStyle = '#ffd796'; cx.beginPath(); cx.arc(a, b, 10 - j * 1.4, 0, 7); cx.fill(); box(a - 12, b - 12, 24, 24); } cx.globalAlpha = 1; cell(need('fx_ball'), 1, 0, px - 20, py - 20, 40, 40); }
            else { const i = need('fx_arrow'), [a, b] = at(Math.min(1, p + .02)); if (ok(i)) { cx.save(); cx.translate(px, py); cx.rotate(Math.atan2(b - py, a - px) - .6); cx.drawImage(i, -46, -34, 92, 69); cx.restore(); box(px - 60, py - 60, 120, 120); } }
          }
        }
      }
      cx.globalAlpha = 1;
    }
  }
  const size = () => { const w = Math.round(Math.min(2160, cv.clientWidth * Math.min(devicePixelRatio || 1, 2))) || 1440; if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); } sc = w / W; cx.setTransform(sc, 0, 0, sc, 0, 0); cx.imageSmoothingQuality = 'high'; dirty = [[0, 0, W, H]]; };
  const tick = t => { raf = seen && !document.hidden ? requestAnimationFrame(tick) : 0; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; step(dt); draw(); };
  const wake = () => { if (seen && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  arm(); size(); addEventListener('resize', size); document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { for (const k in KIND) { need('wk_' + k); need('ht_' + k); } wake(); } }, { rootMargin: '150px' }).observe(cv);
  return { set(k) { fam = k; arm(); wake(); }, foes, run(s) { for (let i = 0; i < s * 30; i++) step(1 / 30); draw(); } };
})();
