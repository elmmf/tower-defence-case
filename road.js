/* living road: enemies walk their loop, towers play the studio's own attack clips, nobody dies.
   page px of the 1440 design, y starts at 3620. Sheets: web/attacks19.py and web/foes19.py */
window.Road = (() => {
  const cv = document.getElementById('road'), cx = cv.getContext('2d'), Y0 = 3620, W = 1440, H = 2240, D = Math.PI * 2;
  const S = {}, need = n => S[n] ||= Object.assign(new Image(), { src: `a/${n}.webp?v=19` }), ok = i => i.complete && i.naturalWidth;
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
  /* cell w,h and foot point ax,ay; n frames of walk and hit; HT length of the one flinch; how many shots one tower gets per lap */
  const KIND = {
    runner: { w: 177.3, h: 206.7, ax: 88.8, ay: 205, wk: 24, ht: 11, HT: .44, fps: 12.5, H: 205, dy: 28, v: 92, face: 1, sh: 62, max: 1 },
    slime: { w: 289.3, h: 180.7, ax: 142.5, ay: 180, wk: 18, ht: 13, HT: .52, fps: 9.6, H: 180, dy: 36, v: 62, face: 1, sh: 120, max: 1 },
    crusher: { w: 372, h: 346, ax: 184.2, ay: 346.2, wk: 19, ht: 6, HT: .48, fps: 14, H: 330, dy: 44, v: 48, face: -1, sh: 120, max: 2 }
  };
  const foes = [];
  [[0, 'runner', 3], [1, 'slime', 2], [2, 'crusher', 1]].forEach(([l, k, n]) => { for (let i = 0; i < n; i++) foes.push({ l, k, q: LANE[l].len * (n === 1 ? .22 : (i + .35) / n), t: i * .37, hit: 0, slow: 0, dir: 1, got: {} }); });
  /* tower foot x, y, height; left tower = the chosen family, right one = its mirrored partner */
  const PL = [[[385, 5552, 300], [1048, 5545, 290]], [[232, 4968, 330], [930, 4968, 330]], [[520, 4395, 385], [1215, 4400, 385]]], REF = [300, 330, 385];
  /* where the shot leaves the tower, measured on the tower pictures of levels 1, 2, 3 */
  const MUZ = {
    ballista: [[98, -188], [110, -195], [116, -210]], cannon: [[31, -251], [37, -263], [53, -308]],
    flame: [[-2, -236], [-4, -240], [-7, -252]], lightning: [[0, -281], [0, -306], [2, -328]], frost: [[0, -30], [0, -33], [0, -39]], totem: [[0, -262], [0, -286], [0, -335]]
  };
  /* parts of the studio clips: x,y offset, w,h in clip px, c columns, n frames, t start, l length of a straight strip */
  const AT = {ballista:{bolt:{l:630,w:769,h:140,c:4,n:1,t:0.4},hit:{x:-152,y:-139,w:338,h:322,c:3,n:9,t:0.533},fly:0.5,T:0.8},cannon:{muz:{x:-3,y:-162,w:318,h:347,c:6,n:32,t:0.0},ball:{l:237,w:376,h:140,c:4,n:1,t:0.333},hit:{x:-344,y:-452,w:796,h:898,c:5,n:20,t:0.4},fly:0.38,T:1.03},flame:{beam:{l:810,w:948,h:300,c:4,n:25,t:0.067},hit:{x:-263,y:-318,w:549,h:580,c:6,n:32,t:0.033},imp:0.1,T:1.07},frost:{ring:{x:-422,y:-188,w:916,h:571,c:4,n:18,t:0.033},hit:{x:-180,y:-125,w:362,h:244,c:4,n:18,t:0.033},imp:0.1,T:0.63},lightning:{orb:{x:-224,y:-214,w:447,h:449,c:6,n:26,t:0.0},beam:{l:875,w:1013,h:300,c:4,n:13,t:0.533},hit:{x:-289,y:-184,w:587,h:471,c:4,n:14,t:0.5},imp:0.5,T:0.93},totem:{heal:{x:-249,y:-715,w:658,h:906,c:7,n:34,t:0.45},T:1.58}};
  const RATE = { ballista: 2, cannon: 2.2, flame: 2.2, lightning: 2.2, frost: 2.4, totem: 3.6 };
  let fam = 'lightning', guns = [], shots = [], seen = false, last = 0, raf = 0, dirty = [];
  const load = () => { for (const f of new Set(guns.map(g => g.f))) for (const p in AT[f]) if (AT[f][p].n) need(`at_${f}_${p}`); };
  const arm = () => {
    shots = []; guns = []; const sec = fam === 'cannon' ? 'ballista' : 'cannon';
    PL.forEach((p, l) => p.forEach(([x, y, h], i) => {
      const f = i ? sec : fam; 
      if (f === 'cannon' && i) h *= .94; const m = i ? -1 : 1, s = h / REF[l], [a, b] = MUZ[f][l];
      guns.push({ id: l * 2 + i, f, l, x, y, k: h / 1000, m, ox: x + m * a * s, oy: y + b * s - Y0, cd: .4 + l * .2 + i * .3 });
    }));
    for (const f of foes) f.got = {};
    if (seen) load();
  };
  const box = (x, y, w, h) => dirty.push([x - 4, y - 4, w + 8, h + 8]);
  /* frame k of a sheet with c columns and r rows into a rect */
  const cell = (i, c, r, k, x, y, w, h, flip) => {
    if (!ok(i)) return; const fw = i.naturalWidth / c, fh = i.naturalHeight / r, u = k % c * fw, v = (k / c | 0) * fh;
    if (flip) { cx.save(); cx.translate(x + w, y); cx.scale(-1, 1); cx.drawImage(i, u, v, fw, fh, 0, 0, w, h); cx.restore(); } else cx.drawImage(i, u, v, fw, fh, x, y, w, h);
    box(x, y, w, h);
  };
  const spot = (f, q = f.q) => { const p = LANE[f.l].at(Math.min(q, LANE[f.l].len)); return [p[0], p[1] - Y0 + KIND[f.k].dy]; };
  const aim = (g, f) => { const [x, y] = spot(f), h = KIND[f.k].H; return g.f === 'frost' ? [x, y - 8] : [x, y - h * (g.f === 'cannon' ? .16 : .42)]; };
  const pick = g => {
    const A = AT[g.f], im = A.fly ? A.fly + .03 : A.imp;
    for (const f of foes) {
      const K = KIND[f.k]; if (f.l !== g.l || f.hit || (f.got[g.id] || 0) >= K.max || f.q < 90 || f.q > LANE[f.l].len - 90) continue;
      const d = (spot(f, f.q + K.v * im)[0] - g.x) * g.m, big = f.k === 'crusher' ? 60 : 0;
      if (g.f === 'frost' ? d > -30 && d < 130 + big : d > 130 && d < 310 + big) return f;
    }
  };
  function step(dt) {
    for (const f of foes) {
      const K = KIND[f.k], L = LANE[f.l]; f.hit = Math.max(0, f.hit - dt); f.slow = Math.max(0, f.slow - dt);
      const v = f.hit ? .15 : f.slow ? .4 : 1; f.t += dt * (f.hit ? 0 : f.slow ? .45 : 1); f.q += K.v * v * dt;
      if (f.q >= L.len) { f.q = 0; f.hit = f.slow = 0; f.got = {}; shots.forEach(s => { if (s.f === f) s.at = s.at || s.to; }); }
      const d = L.at(Math.min(f.q + 6, L.len - 1))[2]; if (Math.abs(d) > .8) f.dir = Math.sign(d);
    }
    for (const g of guns) {
      if ((g.cd -= dt) > 0) continue;
      /* the totem never shoots: it heals the tower that stands with it */
      if (g.f === 'totem') { const m = guns.find(o => o.l === g.l && o !== g), [x, y, h] = PL[g.l][1]; g.cd = RATE.totem; if (m) shots.push({ g, t: 0, heal: [x, y - Y0, h], to: [x, y - Y0], done: 1 }); continue; } const f = pick(g); if (!f) { g.cd = .1; continue; }
      g.cd = RATE[g.f]; f.got[g.id] = (f.got[g.id] || 0) + 1; shots.push({ g, f, t: 0, to: aim(g, f) });
    }
    for (const s of shots) {
      const A = AT[s.g.f], im = A.fly ? A.fly + .03 : A.imp; s.t += dt; if (!s.at && s.f) s.to = aim(s.g, s.f);
      if (!s.done && s.t >= im) { s.done = 1; s.f.hit = KIND[s.f.k].HT; if (s.g.f === 'frost') s.f.slow = 2.6; if (s.g.f === 'cannon' || s.g.f === 'ballista') s.at = s.to; }
    }
    shots = shots.filter(s => s.t < AT[s.g.f].T + .04);
  }
  /* a part of the clip, undistorted, at a point */
  const part = (s, p, x, y) => {
    const g = s.g, A = AT[g.f][p], i = Math.floor((s.t - A.t) * 30); if (i < 0 || i >= A.n) return; const k = g.k, w = A.w * k, h = A.h * k;
    cell(need(`at_${g.f}_${p}`), A.c, Math.ceil(A.n / A.c), i, g.m > 0 ? x + A.x * k : x - A.x * k - w, y + A.y * k, w, h, g.m < 0);
  };
  /* a straight strip turned to the target: tip at x,y */
  const strip = (s, p, x, y, a, kx, ky, i) => {
    const im = need(`at_${s.g.f}_${p}`), A = AT[s.g.f][p]; if (!ok(im)) return; const fw = im.naturalWidth / A.c, fh = im.naturalHeight / Math.ceil(A.n / A.c), w = A.w * kx, h = A.h * ky, r = Math.hypot(w, h / 2);
    cx.save(); cx.translate(x, y); cx.rotate(a); if (s.g.m < 0) cx.scale(1, -1); cx.drawImage(im, i % A.c * fw, (i / A.c | 0) * fh, fw, fh, -(60 + A.l) * kx, -h / 2, w, h); cx.restore(); box(x - r, y - r, r * 2, r * 2);
  };
  /* a slowed enemy walks on ice until the cold is gone */
  const chill = (f, x, y, r) => {
    const a = Math.min(1, f.slow / .5, (2.6 - f.slow) / .2); cx.save(); cx.translate(x + 4, y - r * .16); cx.scale(1, .36);
    const g = cx.createRadialGradient(0, 0, r * .2, 0, 0, r); g.addColorStop(0, 'rgba(214,248,255,.85)'); g.addColorStop(.72, 'rgba(96,205,255,.62)'); g.addColorStop(1, 'rgba(96,205,255,0)');
    cx.globalAlpha = a; cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.restore(); cx.save(); cx.fillStyle = '#eafcff';
    for (let i = 0; i < 7; i++) { const t = (f.slow * .9 + i * .37) % 1, w = i * .9, q = r * (.35 + .6 * ((i * .618) % 1)), px = x + Math.cos(w) * q, py = y - r * .1 + Math.sin(w) * q * .3 - (1 - t) * r * 1.1, d = 3 + 3 * t; cx.globalAlpha = a * Math.min(1, t * 3, (1 - t) * 3); cx.beginPath(); cx.moveTo(px, py - d * 1.5); cx.lineTo(px + d, py); cx.lineTo(px, py + d * 1.5); cx.lineTo(px - d, py); cx.fill(); }
    cx.restore(); box(x - r - 8, y - r * 1.5, r * 2 + 20, r * 2);
  };
  /* the healing light flies over the road, then the studio's own green crosses rise around the tower */
  const heal = s => {
    const g = s.g, A = AT.totem.heal, [x, y, h] = s.heal, u = Math.min(1, s.t / .5), k = h / 1000 * 1.3, i = Math.floor((s.t - A.t) * 30), at = v => [g.ox + (x - g.ox) * v, g.oy + (y - h * .45 - g.oy) * v - 150 * v * (1 - v) * 4 * .6];
    if (u < 1) { cx.save(); for (let j = 0; j < 14; j++) { const v = u - j * .022; if (v < 0) break; const [a, b] = at(v), r = 17 - j; const q = cx.createRadialGradient(a, b, 0, a, b, r * 1.7); q.addColorStop(0, '#fffbe0'); q.addColorStop(.35, 'rgba(170,255,190,.9)'); q.addColorStop(1, 'rgba(60,230,140,0)'); cx.globalAlpha = 1 - j / 14; cx.fillStyle = q; cx.beginPath(); cx.arc(a, b, r * 1.7, 0, 7); cx.fill(); box(a - r * 2, b - r * 2, r * 4, r * 4); } cx.restore(); }
    if (i >= 0 && i < A.n) cell(need('at_totem_heal'), A.c, Math.ceil(A.n / A.c), i, x + A.x * k, y + A.y * k + 6, A.w * k, A.h * k, false);
  };
  function draw() {
    for (const [x, y, w, h] of dirty) cx.clearRect(x, y, w, h); dirty = [];
    for (const s of shots) if (s.g.f === 'frost') part(s, 'ring', s.g.ox, s.g.oy);
    for (const f of [...foes].sort((a, b) => spot(a)[1] - spot(b)[1])) {
      const K = KIND[f.k], [x, y] = spot(f), near = Math.min(f.q, LANE[f.l].len - f.q), a = Math.min(1, near / 55), z = .82 + .18 * a, fl = f.dir !== K.face, X = x - (fl ? K.w - K.ax : K.ax) * z, Y = y - K.ay * z;
      const wk = need('wk_' + f.k), ht = need('ht_' + f.k), rows = Math.ceil(K.wk / 8), k = (f.t * K.fps | 0) % K.wk;
      cx.globalAlpha = a * .34; cx.fillStyle = '#1b1040'; cx.beginPath(); cx.ellipse(x + 8, y - K.sh * .2, K.sh * z, K.sh * .26 * z, 0, 0, 7); cx.fill(); box(x - K.sh, y - K.sh * .6, K.sh * 2 + 16, K.sh);
      if (f.slow) chill(f, x, y, K.sh * z * 1.15);
      const p = 1 - f.hit / K.HT, hw = f.hit && ok(ht) ? Math.min(1, p * 9, (1 - p) * 6) : 0;
      if (hw < 1) { cx.globalAlpha = a; cell(wk, 8, rows, k, X, Y, K.w * z, K.h * z, fl); }
      if (hw) { cx.globalAlpha = a * hw; cell(ht, 8, Math.ceil(K.ht / 8), Math.min(K.ht - 1, p * K.ht | 0), X, Y, K.w * z, K.h * z, fl); }
      cx.globalAlpha = 1;
    }
    for (const s of shots) {
      if (s.heal) { heal(s); continue; }
      const g = s.g, A = AT[g.f], [x, y] = s.at || s.to, k = g.k;
      if (A.beam) { const i = Math.floor((s.t - A.beam.t) * 30); if (i >= 0 && i < A.beam.n) { const d = Math.hypot(x - g.ox, y - g.oy), q = d / A.beam.l; strip(s, 'beam', x, y, Math.atan2(y - g.oy, x - g.ox), q, Math.max(k, q * .8), i); } }
      if (A.fly && s.t < A.fly + .03) {
        const u = Math.min(1, Math.max(0, (s.t - .03) / A.fly)), dx = x - g.ox, dy = y - g.oy, up = g.f === 'cannon' ? 70 * k / .3 : 0, at = v => up ? [g.ox + dx * v, g.oy + dy * v * v - up * v * (1 - v)] : [g.ox + dx * v, g.oy + dy * v], [px, py] = at(u), [qx, qy] = at(u + .02);
        cx.save(); if (g.m > 0) { cx.beginPath(); cx.rect(g.ox - 30, 0, W, H); cx.clip(); } else { cx.beginPath(); cx.rect(0, 0, g.ox + 30, H); cx.clip(); }
        cx.globalAlpha = Math.min(1, u * 8); strip(s, g.f === 'cannon' ? 'ball' : 'bolt', px, py, Math.atan2(qy - py, qx - px), k, k, 0); cx.restore();
      }
      if (A.muz) part(s, 'muz', g.ox, g.oy); if (A.orb) part(s, 'orb', g.ox, g.oy); part(s, 'hit', x, y);
    }
  }
  const size = () => { const w = Math.round(Math.min(2160, cv.clientWidth * Math.min(devicePixelRatio || 1, 2))) || 1440; if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); } const sc = w / W; cx.setTransform(sc, 0, 0, sc, 0, 0); cx.imageSmoothingQuality = 'high'; dirty = [[0, 0, W, H]]; };
  const tick = t => { raf = seen && !document.hidden ? requestAnimationFrame(tick) : 0; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; step(dt); draw(); };
  const wake = () => { if (seen && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  arm(); size(); addEventListener('resize', size); document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { for (const k in KIND) { need('wk_' + k); need('ht_' + k); } load(); wake(); } }, { rootMargin: '400px' }).observe(cv);
  return { set(k) { fam = k; arm(); wake(); }, foes, get guns() { return guns; }, get shots() { return shots; }, run(s) { for (let i = 0; i < s * 60; i++) step(1 / 60); draw(); } };
})();
