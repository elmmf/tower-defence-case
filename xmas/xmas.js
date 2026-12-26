// winter yard: toys with weight, a cord with a plug, lights and snow. No libraries.
(() => {
  const $ = id => document.getElementById(id), sec = $('xm'); if (!sec) return;
  const board = $('talk'), box = $('xtoys'), L = $('xlights'), S = $('xsnow'), c = L.getContext('2d'), s = S.getContext('2d');
  const tree = $('xtree'), plug = $('xplug'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const base = 'xmas/', G = 2600, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* one thing from each of the studio's own games: picture, width, height, where the ring sits, name, game */
  const TOY = [['hook', 66, 108, -4, 'Pirate hook', 'Last Pirate'], ['helmet', 81, 104, 2, 'Diving helmet', 'Ocean Keeper'], ['pot', 99, 92, 6, 'Pot of gold', 'Last Pirates: Die Together'],
    ['magnet', 104, 100, 1, 'Magnet', 'Zombie Run 2'], ['ship', 93, 97, 11, 'Longship', 'Last Viking'], ['popcorn', 77, 104, 0, 'Popcorn', 'PopCorn Blast'],
    ['taxi', 108, 86, 4, 'Taxi', 'Kids Theater: Cars Show'], ['hat', 108, 70, 0, 'Straw hat', 'Spirit Run'], ['fish', 43, 108, -2, 'Red fish', 'Last Fishing']];
  /* board numbers: the same as in xmas.css */
  const D = { w: 1600, h: 900, n: 9, ts: 1, cap: 24, ground: 852, bag: [345, 698, 260], tree: [-6, 230, 392, 610], cord: [50, 400, 4, 46], bw: 21, gap: 50, hole: [1385, 641], rope: [1250, 5, 566], pw: 138, tbw: 13, flakes: 130 };
  const M = { w: 390, h: 966, n: 9, ts: .56, cap: 15, ground: 915, bag: [126, 842, 152], tree: [4, 470, 244, 380], cord: [-5, 134, 4, 30], bw: 12, gap: 25, hole: [309.7, 730], rope: [263, 392, 236], pw: 92, tbw: 9, flakes: 60 };
  const SPOT = [[.5, .16], [.33, .33], [.66, .35], [.25, .52], [.52, .5], [.78, .53], [.17, .7], [.45, .7], [.74, .71]];
  /* the sack, in parts of its width: mouth, lip, places for the toys (centre x, top y, tilt, layer); the first three stick out */
  const MOUTH = [.185, .83], BAGH = .7596, SEAT = [[.375, -.02, -.17, 13], [.645, -.02, .15, 13], [.51, -.075, .03, 12], [.34, .26, 0, 11], [.51, .28, 0, 11], [.68, .26, 0, 11], [.4, .32, 0, 11], [.6, .32, 0, 11], [.5, .34, 0, 11]];
  const bags = [...board.querySelectorAll('.xbag')]; let bs = 0, bv = 0;
  let C, k = 1, ox = 0, W = 0, H = 0, dpr = 1, toys = [], rope = [], flakes = [], bits = [], lit = 0, litAt = -9, sw = 0, sv = 0, T = 0, seen = false, raf = 0, last = 0, acc = 0;

  const bulbs = new Image(); bulbs.src = base + 'bulbs.webp';
  const RGB = ['255,84,70', '255,205,70', '90,235,120', '96,170,255', '212,120,255'];
  const glow = RGB.map(q => { const e = document.createElement('canvas'); e.width = e.height = 96; const g = e.getContext('2d'), r = g.createRadialGradient(48, 48, 0, 48, 48, 48); r.addColorStop(0, `rgba(${q},.85)`); r.addColorStop(.35, `rgba(${q},.32)`); r.addColorStop(1, `rgba(${q},0)`); g.fillStyle = r; g.fillRect(0, 0, 96, 96); return e; });

  /* the tree outline: a hook holds only here */
  const onTree = (x, y) => { const [a, b, w, h] = C.tree, u = (x - a) / w, v = (y - b) / h; return v > .03 && v < .87 && Math.abs(u - .5) < .07 + .43 * v; };
  const pivotOf = t => { const [a, b, w, h] = C.tree, X = a + w / 2, Y = b + h * .97, q = Math.cos(sw), z = Math.sin(sw), dx = t.hx - X, dy = t.hy - Y; return [X + dx * q - dy * z, Y + dx * z + dy * q]; };

  /* ---------- toys ---------- */
  function build() {
    box.textContent = '';
    toys = [...Array(C.n)].map((_, i) => {
      const [id, w, h, dx, name, game] = TOY[i], b = document.createElement('button');
      b.className = 'toy'; b.type = 'button'; b.setAttribute('aria-label', `${name} from ${game}: press to hang it on the tree`);
      b.style.cssText = `--w:calc(var(--k)*${w * C.ts});--h:calc(var(--k)*${h * C.ts});--c:${C.cap};--dx:${dx * C.ts}`;
      b.innerHTML = `<img class="c" src="${base}cap.webp" alt=""><img class="b" src="${base}t_${id}.webp" alt="">`; box.append(b);
      const t = { game, el: b, w: w * C.ts, h: h * C.ts, m: 'bag', x: 0, y: 0, z: 0, vx: 0, vy: 0, a: 0, av: 0, px: 0, py: 0, hx: 0, hy: 0 };
      t.L = t.h / 2 + C.cap * .62; b.onpointerenter = e => { if (e.pointerType === 'mouse') t.hov = true; }; b.onpointerleave = () => { t.hov = false; }; b.onfocus = () => { t.hov = b.matches(':focus-visible'); }; b.onblur = () => { t.hov = false; }; hand(b, t, toyDown, toyMove, toyUp); return t;
    });
    sack = toys.slice(); toys.forEach(t => { [t.x, t.y, t.a] = seat(t); });
  }
  let sack = [];
  const seat = t => { const [x, y, w] = C.bag, s = SEAT[sack.indexOf(t)]; return [x + s[0] * w, y + s[1] * w + t.h / 2, s[2]]; };
  const overBag = (x, y) => { const [a, b, w] = C.bag; return x > a + w * .1 && x < a + w * .9 && y > b - w * .3 && y < b + w * BAGH; };
  const intoBag = t => { t.m = 'bag'; t.auto = null; sack.push(t); bv += 7; count(); };
  /* pointer: a drag, or a tap that does the whole move by itself */
  function hand(el, o, down, move, up) {
    let id = null, sx, sy, far;
    const at = e => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
    el.addEventListener('pointerdown', e => { if (e.button || id !== null) return; id = e.pointerId; el.setPointerCapture(id); sx = e.clientX; sy = e.clientY; far = false; el.classList.add('top'); down(o, ...at(e)); });
    el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; far ||= Math.hypot(e.clientX - sx, e.clientY - sy) > 7; if (far) move(o, ...at(e)); });
    const end = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('top'); up(o, !far && e.type === 'pointerup'); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ' || e.repeat) return; e.preventDefault(); down(o); up(o, true); });
    el.addEventListener('dragstart', e => e.preventDefault());
  }
  const ring = t => [t.x + Math.sin(t.a) * t.L, t.y - Math.cos(t.a) * t.L];
  function toyDown(t) { t.was = t.m; if (t.m === 'bag') { sack.splice(sack.indexOf(t), 1); bv -= 6; } const p = t.m === 'hung' ? pivotOf(t) : ring(t);[t.gx, t.gy] = p; t.tx = p[0]; t.ty = p[1]; if (t.m !== 'hung') { t.px = t.x; t.py = t.y; } t.m = 'drag'; t.auto = null; }
  function toyMove(t, x, y) { t.tx = clamp(x, -ox / k + 10, (W - ox) / k - 10); t.ty = clamp(y - t.h * .35, 6, C.ground - t.L - t.h * .3); }
  function toyUp(t, tap) {
    if (tap && t.was !== 'hung') { const [a, b, w, h] = C.tree, free = SPOT.filter(p => !toys.some(o => o !== t && o.m === 'hung' && Math.hypot(o.hx - a - p[0] * w, o.hy - b - p[1] * h) < w * .13)), p = free[0] || SPOT[4]; t.auto = { t: 0, x: t.gx, y: t.gy, X: a + p[0] * w, Y: b + p[1] * h }; return; }
    if (tap) { drop(t); return; }
    overBag(t.x, t.y) ? intoBag(t) : onTree(t.gx, t.gy) ? hang(t) : drop(t);
  }
  function hang(t) { t.hx = t.gx; t.hy = t.gy; t.m = 'hung'; t.say = T + 2; const d = clamp((t.x - t.px) * .02, -.012, .012) || .006; sv += d * 6; toys.forEach(o => { if (o !== t && o.m === 'hung') o.px -= rnd(-.5, .5); }); count(); }
  function drop(t) { t.vx = clamp((t.x - t.px) * 120, -1500, 1500); t.vy = clamp((t.y - t.py) * 120, -1500, 1500); t.av = clamp(t.vx * .004, -5, 5); t.m = 'free'; count(); }
  function count() {
    const n = toys.filter(t => t.m === 'hung').length, full = n === C.n; $('xn').textContent = `${n} of ${C.n}`;
    if (full && !sec.classList.contains('done')) { const [a, b, w] = C.tree; for (let i = 0; i < 46; i++) { const q = rnd(0, 6.28), v = rnd(120, 620); bits.push({ x: a + w / 2, y: b, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 160, l: rnd(.7, 1.5), c: i % 5 }); } }
    sec.classList.toggle('done', full); words();
  }
  function words() {
    const h = $('xh'), all = lit && sec.classList.contains('done'), t = all ? 'Happy New Year!' : 'Video presentation'; if (h.textContent === t) return;
    h.textContent = h.dataset.t = t; $('xp').textContent = all ? 'To everyone at RetroStyle Games. These toys come from your own games.' : $('xp').dataset.t;
  }

  /* ---------- plug and cord ---------- */
  const P = { m: 'hang', a: Math.PI / 2, x: 0, y: 0, tx: 0, ty: 0 }, N = 34, TAIL = .42;
  const mid = () => C.pw * .36, inAt = () => [C.hole[0] + C.pw * .1 - C.pw * .66, C.hole[1] + C.pw * .05];
  function ropeUp() { const [x, y, l] = C.rope; P.len = l; rope = [...Array(N)].map((_, i) => { const Y = y + l * i / (N - 1); return { x, y: Y, px: x, py: Y }; }); P.m = 'hang'; P.a = Math.PI / 2 + .2; }
  function plugDown() { P.was = P.m; const e = rope[N - 1]; P.cx = P.tx = e.x + Math.cos(P.a) * mid(); P.cy = P.ty = e.y + Math.sin(P.a) * mid(); P.auto = null; P.lock = false; if (P.m !== 'in') P.m = 'drag'; }
  function plugMove(_, x, y) { P.tx = x; P.ty = y; if (P.m === 'in' && Math.hypot(x - C.hole[0] + C.pw * .4, y - C.hole[1]) > C.pw * .66) { power(0); P.m = 'drag'; P.cx = x; P.cy = y; P.lock = true; } }
  function plugUp(_, tap) {
    if (tap && P.was === 'in') { power(0); P.m = 'hang'; const e = rope[N - 1]; e.px = e.x + 3; e.py = e.y; return; }
    if (tap) { P.auto = { t: 0, x: P.cx, y: P.cy, X: C.hole[0] - C.pw * .35, Y: C.hole[1] }; return; }
    if (P.m === 'drag') P.m = 'hang';
  }
  function power(v) { if (lit === v) return; lit = v; litAt = T; sec.classList.toggle('lit', !!v); $('xs').textContent = v ? 'Lights are on' : 'Plug in the lights'; plug.setAttribute('aria-pressed', !!v); words(); if (v) for (let i = 0; i < 14; i++) { const q = rnd(2.2, 4.1), w = rnd(120, 420); bits.push({ x: C.hole[0], y: C.hole[1], vx: Math.cos(q) * w, vy: Math.sin(q) * w, l: rnd(.3, .7), c: 1 }); } }
  hand(plug, P, plugDown, plugMove, plugUp);

  /* ---------- one step, 1/120 s ---------- */
  const dt = 1 / 120, ease = v => v < .5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2;
  function step() {
    T += dt; bv += (-bs * 420 - bv * 13) * dt; bs += bv * dt; sv += (-sw * 90 - sv * 5) * dt; sw += sv * dt;
    for (const t of toys) {
      if (t.m === 'bag') { const [x, y, a] = seat(t); t.x += (x - t.x) * .07; t.y += (y - t.y) * .07; t.a += (Math.atan2(Math.sin(a - t.a), Math.cos(a - t.a))) * .07; }
      else if (t.m === 'free') {
        t.vy += G * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.av * dt; const g = C.ground - t.h / 2;
        if (t.y >= g) { t.y = g; if (t.vy > 150) { t.av += t.vx * .003 + rnd(-.6, .6); t.vy *= -.34; } else t.vy = 0; t.vx *= .985; t.av += (-Math.sin(t.a) * 70 - t.av * 5) * dt; if (Math.abs(t.vx) < 3) t.vx = 0; }
        const l = -ox / k + t.w / 2, r = (W - ox) / k - t.w / 2; if (t.x < l) { t.x = l; t.vx = Math.abs(t.vx) * .5; } if (t.x > r) { t.x = r; t.vx = -Math.abs(t.vx) * .5; }
        /* the sack catches what falls into its mouth and is a wall for the rest */
        const [bx, by, bw] = C.bag; if (t.y > by - t.h * .2 && t.x > bx - t.w * .3 && t.x < bx + bw + t.w * .3) { if (t.vy > 0 && t.y < by + bw * .2 && t.x > bx + bw * MOUTH[0] && t.x < bx + bw * MOUTH[1]) intoBag(t); else if (t.x < bx + bw / 2) { t.x = bx - t.w * .3; t.vx = -Math.abs(t.vx) * .5 - 40; } else { t.x = bx + bw + t.w * .3; t.vx = Math.abs(t.vx) * .5 + 40; } }
      } else {
        if (t.auto) { const u = t.auto; u.t = Math.min(1, u.t + dt / .75); const e = ease(u.t); t.tx = u.x + (u.X - u.x) * e; t.ty = u.y + (u.Y - u.y) * e - Math.sin(e * Math.PI) * C.h * .1; if (u.t === 1 && Math.hypot(t.gx - u.X, t.gy - u.Y) < 2) { t.auto = null; hang(t); } }
        let hx, hy; if (t.m === 'drag') { t.gx += (t.tx - t.gx) * .16; t.gy += (t.ty - t.gy) * .16; hx = t.gx; hy = t.gy; } else[hx, hy] = pivotOf(t);
        const f = t.m === 'drag' ? .985 : .994, nx = t.x + (t.x - t.px) * f, ny = t.y + (t.y - t.py) * f + G * dt * dt; t.px = t.x; t.py = t.y;
        const dx = nx - hx, dy = ny - hy, l = Math.hypot(dx, dy) || 1; t.x = hx + dx / l * t.L; t.y = hy + dy / l * t.L; t.a = Math.atan2(hx - t.x, t.y - hy);
      }
    }
    for (let i = 0; i < toys.length; i++) for (let j = i + 1; j < toys.length; j++) {
      const a = toys[i], b = toys[j]; if (a.m !== 'free' || b.m !== 'free') continue; const R = (a.w + b.w) * .4, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= R || !d) continue;
      const p = (R - d) / 2 * .3, u = dx / d || .01; a.x -= u * p; b.x += u * p; const v = (b.vx - a.vx) * .5; if (v * u < 0) { a.vx += v; b.vx -= v; a.av -= v * .002; b.av += v * .002; }
    }
    /* cord */
    if (P.auto) { const u = P.auto; u.t = Math.min(1, u.t + dt / .7); const e = ease(u.t); P.tx = u.x + (u.X - u.x) * e; P.ty = u.y + (u.Y - u.y) * e; }
    if (P.m === 'drag') {
      P.cx += (P.tx - P.cx) * .2; P.cy += (P.ty - P.cy) * .2; P.a += (0 - P.a) * .06;
      const d = Math.hypot(P.cx + C.pw * .5 - C.hole[0], P.cy - C.hole[1]); if (d > C.pw * .55) P.lock = false;
      if (d < C.pw * .3 && !P.lock) { P.m = 'in'; P.auto = null; power(1); }
    }
    const e = rope[N - 1], [ax, ay, rest] = C.rope;
    /* the cord gives some slack when the plug is pulled, so in the socket it hangs in a loop */
    const far = Math.hypot(e.x - ax, e.y - ay), want = P.m === 'in' ? far + C.pw * .62 : P.m === 'drag' ? Math.max(rest, far + C.pw * .3) : rest; P.len += (want - P.len) * (P.m === 'hang' ? .012 : .05); const len = P.len, seg = len / (N - 1);
    for (let i = 1; i < N; i++) { const p = rope[i], g = P.m === 'hang' ? .986 : .98, lim = C.pw * .055, vx = clamp((p.x - p.px) * g, -lim, lim), vy = clamp((p.y - p.py) * g, -lim, lim); p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G * .6 * dt * dt; }
    let fix = null;
    if (P.m === 'drag') { let x = P.cx - Math.cos(P.a) * mid(), y = P.cy - Math.sin(P.a) * mid(); const d = Math.hypot(x - ax, y - ay), m = C.h * .95; if (d > m) { x = ax + (x - ax) / d * m; y = ay + (y - ay) / d * m; } fix = [x, y]; }
    if (P.m === 'in') { const q = inAt(); fix = [e.x + (q[0] - e.x) * .25, e.y + (q[1] - e.y) * .25]; P.a += (0 - P.a) * .25; }
    const ta = P.a + Math.PI - TAIL, tx = Math.cos(ta) * seg, ty = Math.sin(ta) * seg;
    for (let q = 0; q < 26; q++) {
      rope[0].x = ax; rope[0].y = ay; if (fix) { e.x = fix[0]; e.y = fix[1]; }
      for (let i = 0; i < N - 1; i++) { const a = rope[i], b = rope[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - seg) / d, wa = i ? (i === N - 2 ? .92 : .5) : 0, wb = i === N - 2 ? (fix ? 0 : .08) : i ? .5 : 1; a.x += dx * f * (fix && i === N - 2 ? 1 : wa); a.y += dy * f * (fix && i === N - 2 ? 1 : wa); b.x -= dx * f * wb; b.y -= dy * f * wb; }
      /* a cord does not fold sharply; in the socket it leaves the plug along its tail */
      for (let i = 1; i < N - 1; i++) { const a = rope[i - 1], b = rope[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = seg * 1.93; if (d < m) { const f = (m - d) / d * .22; if (i > 1) { a.x -= dx * f; a.y -= dy * f; } if (i < N - 2) { b.x += dx * f; b.y += dy * f; } } }
      if (P.m === 'in') for (let i = 1; i < 3; i++) { const p = rope[N - 1 - i]; p.x += (e.x + tx * i - p.x) * .5; p.y += (e.y + ty * i - p.y) * .5; }
    }
    if (P.m === 'hang') { const b = rope[N - 3]; let d = Math.atan2(e.y - b.y, e.x - b.x) + .2 - P.a; d = Math.atan2(Math.sin(d), Math.cos(d)); P.a += d * .12; }
    for (let i = bits.length; i--;) { const b = bits[i]; b.vy += 900 * dt; b.vx *= .99; b.x += b.vx * dt; b.y += b.vy * dt; if ((b.l -= dt) <= 0) bits.splice(i, 1); }
  }

  /* one label with the name of the game, over the toy in hand, just hung or under the mouse */
  const tag = $('xtag'); let tagT = null, tagW = 0;
  function name() {
    const t = toys.find(t => t.m === 'drag') || toys.reduce((a, t) => t.say > T && !(a && a.say > t.say) ? t : a, null) || toys.find(t => t.hov) || null;
    if (t && t !== tagT) { tag.textContent = t.game; tagW = tag.offsetWidth / 2; }
    if (t !== tagT) { tag.classList.toggle('on', !!t); tagT = t; }
    if (!t) return; const [x, y] = ring(t); tag.style.transform = `translate(${(clamp(x * k, tagW + 8 - ox, W - ox - tagW - 8) - tagW).toFixed(1)}px,${(y * k - tag.offsetHeight - 8).toFixed(1)}px)`;
  }

  /* ---------- drawing ---------- */
  const sag = (a, b, h, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + h * 4 * u * (1 - u)];
  const bulb = (x, y, w, ang, i, d) => {
    const n = i % 5, p = lit ? clamp((T - litAt - d) * 5, 0, 1) : clamp(1 - (T - litAt) * 6, 0, 1), v = p * (calm ? .95 : .74 + .26 * Math.sin(T * 2.1 + n * 1.257)), h = w * 154 / 60;
    c.save(); c.translate(x, y); c.rotate(ang); c.drawImage(bulbs, n * 60, 0, 60, 154, -w / 2, -h * .1, w, h);
    if (v > .02) { c.globalAlpha = Math.min(1, v * 1.15); c.drawImage(bulbs, n * 60, 154, 60, 154, -w / 2, -h * .1, w, h); c.globalCompositeOperation = 'lighter'; c.globalAlpha = v * .8; const g = w * 6.4; c.drawImage(glow[n], -g / 2, h * .62 - g / 2, g, g); }
    c.restore();
  };
  const line = (pts, w) => { c.lineCap = c.lineJoin = 'round'; for (const [q, z, o] of [['#0b2a1c', w, 0], ['#2f7a50', w * .5, -w * .16]]) { c.strokeStyle = q; c.lineWidth = z; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] + o, p[1] + o) : c.moveTo(p[0] + o, p[1] + o)); c.stroke(); } };
  /* the cord with the plug: a smooth curve that runs into the tail of the plug */
  function cord() {
    const e = rope[N - 1], t = P.a + Math.PI - TAIL, l = C.pw * .24, m = N - 5, w = C.pw * .085;
    c.lineCap = c.lineJoin = 'round';
    for (const [q, z, o] of [['#1b3628', w, 0], ['#33604a', w * .7, 0], ['#5a9070', w * .18, -w * .16]]) {
      c.strokeStyle = q; c.lineWidth = z; c.beginPath(); c.moveTo(rope[0].x + o, rope[0].y);
      for (let i = 1; i < m; i++) c.quadraticCurveTo(rope[i].x + o, rope[i].y + o, (rope[i].x + rope[i + 1].x) / 2 + o, (rope[i].y + rope[i + 1].y) / 2 + o);
      c.bezierCurveTo(rope[m].x + o, rope[m].y + o, e.x + Math.cos(t) * l + o, e.y + Math.sin(t) * l + o, e.x + o, e.y + o); c.stroke();
    }
  }
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, 0);
    const [x0, st, y0, sg] = C.cord, l = -ox / k, r = (W - ox) / k, wind = calm ? 0 : T; let i = 0;
    /* cord with the plug, behind the garland */
    cord();
    for (let n = Math.floor((l - x0) / st); x0 + n * st < r; n++) {
      const a = [x0 + n * st, y0], b = [x0 + (n + 1) * st, y0], h = sg * (n & 1 ? .82 : 1), pts = []; for (let u = 0; u <= 1.001; u += .05) pts.push(sag(a, b, h, u)); line(pts, C.bw * .26);
      const m = Math.round(st / C.gap); for (let j = 0; j < m; j++) { const u = (j + .5) / m, p = sag(a, b, h, u), id = ((n * m + j) % 5 + 5) % 5; bulb(p[0], p[1], C.bw, Math.sin(wind * 1.3 + p[0] * .02) * .07 + (u - .5) * -.18, id, Math.abs(p[0] - C.rope[0]) / C.w * .8); }
    }
    /* lights on the tree, they sway with it */
    const [ta, tb, tw, th] = C.tree; c.save(); c.translate(ta + tw / 2, tb + th * .97); c.rotate(sw); c.translate(-ta - tw / 2, -tb - th * .97);
    for (const [a, b, q, z, h, m] of [[.37, .155, .62, .2, .03, 4], [.26, .34, .76, .39, .045, 6], [.17, .53, .85, .58, .05, 8], [.08, .72, .93, .77, .055, 9]]) {
      const A = [ta + a * tw, tb + b * th], B = [ta + q * tw, tb + z * th], pts = []; for (let u = 0; u <= 1.001; u += .05) pts.push(sag(A, B, h * th, u)); line(pts, C.tbw * .24);
      for (let j = 0; j < m; j++) { const p = sag(A, B, h * th, (j + .5) / m); bulb(p[0], p[1], C.tbw, 0, i++ * 2 + j, .9 + b * .6); }
    }
    c.restore();
    /* threads of the toys that hang */
    c.strokeStyle = '#ffe9a6'; c.lineWidth = Math.max(1.2, C.bw * .09); for (const t of toys) if (t.m === 'hung') { const [x, y] = pivotOf(t), e = [t.x + Math.sin(t.a) * (t.h / 2 + C.cap * .4), t.y - Math.cos(t.a) * (t.h / 2 + C.cap * .4)]; c.beginPath(); c.moveTo(x, y); c.lineTo(e[0], e[1]); c.stroke(); }
    c.globalCompositeOperation = 'lighter'; for (const b of bits) { c.globalAlpha = Math.min(1, b.l * 1.6); const z = C.bw * 1.5; c.drawImage(glow[b.c], b.x - z / 2, b.y - z / 2, z, z); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    for (const t of toys) { const z = t.m === 'bag' ? SEAT[sack.indexOf(t)][3] : t.m === 'drag' ? 17 : t.say > T ? 16 : t.m === 'hung' ? 5 : 15; if (z !== t.z) t.el.style.zIndex = t.z = z; }
    name();
    for (const b of bags) b.style.transform = `scale(${(1 + bs * .5).toFixed(4)},${(1 - bs).toFixed(4)})`;
    for (const t of toys) t.el.style.transform = `translate(${(t.x * k).toFixed(2)}px,${(t.y * k).toFixed(2)}px) rotate(${t.a.toFixed(4)}rad)`;
    const e = rope[N - 1]; plug.style.transform = `translate(${(e.x * k).toFixed(2)}px,${(e.y * k).toFixed(2)}px) rotate(${P.a.toFixed(4)}rad)`;
    tree.style.transform = `rotate(${sw.toFixed(5)}rad)`;
  }
  function snow(d) {
    s.setTransform(dpr, 0, 0, dpr, 0, 0); s.clearRect(0, 0, W, H); s.fillStyle = '#fff';
    for (const f of flakes) { f.y += f.v * d; f.x += Math.sin(T * f.q + f.p) * f.v * .35 * d; if (f.y > H + 6) { f.y = -6; f.x = rnd(0, W); } s.globalAlpha = f.o; s.beginPath(); s.arc(f.x, f.y, f.r, 0, 6.283); s.fill(); }
    s.globalAlpha = 1;
  }
  function size() {
    const m = matchMedia('(max-width:900px) and (orientation:portrait)').matches ? M : D, fresh = m !== C; C = m; k = board.clientWidth / C.w; W = sec.clientWidth; H = Math.round(C.h * k); ox = board.offsetLeft; dpr = Math.min(devicePixelRatio || 1, 1.75);
    for (const e of [L, S]) { e.width = Math.round(W * dpr); e.height = Math.round(H * dpr); }
    plug.style.setProperty('--pw', C.pw); if (fresh) { lit && power(0); ropeUp(); build(); count(); }
    flakes = [...Array(Math.round(C.flakes * clamp(W / (C.w * k), 1, 1.6)))].map(() => { const z = Math.random(); return { x: rnd(0, W), y: rnd(0, H), r: (.9 + z * 2.6) * Math.max(.8, k * (C === M ? .8 : 1)), v: (26 + z * 62) * Math.max(.8, k * (C === M ? .8 : 1)), o: .35 + z * .6, q: rnd(.4, 1.3), p: rnd(0, 6) }; });
    draw(); snow(0);
  }
  function loop(n) { raf = 0; if (!seen) return; const d = Math.min(.05, (n - last) / 1000 || 0); last = n; acc += d; let z = 0; while (acc >= dt && z++ < 8) { step(); acc -= dt; } if (z >= 8) acc = 0; draw(); if (!calm) snow(d); raf = requestAnimationFrame(loop); }
  bulbs.onload = () => draw(); size(); let rw = innerWidth, rt; addEventListener('resize', () => { if (innerWidth === rw && innerWidth <= 900) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(size, 120); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { rootMargin: '80px' }).observe(L);
  if (location.hostname === '127.0.0.1') window.xmTest = { toys: () => toys, P, rope: () => rope, cfg: () => C, k: () => k };
})();
