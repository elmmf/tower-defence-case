(() => {
  const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)];
  const load = src => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = src; });
  const press = (list, b) => list.forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });

  /* trailer */
  const dlg = $('dlg'), film = $('film'), loop = $('loop');
  $('play').onclick = () => { loop.pause(); dlg.showModal(); film.currentTime = 0; film.play().catch(() => {}); };
  $('cls').onclick = () => dlg.close();
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  dlg.addEventListener('close', () => { film.pause(); loop.play().catch(() => {}); });

  /* the talk: loads only after a click, then the browser's own controls */
  const talk = $('talkv'), talkp = $('talkp');
  talkp.onclick = () => { talkp.hidden = true; talk.controls = true; talk.play().catch(() => {}); talk.focus({ preventScroll: true }); };

  /* videos play only while they are on screen */
  const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
    if (on && v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; }
    if (on && !dlg.open) v.play().catch(() => {}); else v.pause();
  }), { rootMargin: '200px' });
  all('.loop,.clip').forEach(v => io.observe(v));

  /* towers */
  const layers = $('layers'), tiles = all('.tile6');
  let want = 'lightning';
  const layer = async k => {
    let el = layers.querySelector(`[data-k=${k}]`);
    if (!el) {
      el = await load(`a/tb_${k}.webp`);
      const twin = layers.querySelector(`[data-k=${k}]`); if (twin) return twin;
      el.dataset.k = k; el.alt = `${k[0].toUpperCase() + k.slice(1)} towers at levels 1, 2 and 3`;
      layers.append(el); el.getBoundingClientRect();
    }
    return el;
  };
  tiles.forEach(b => b.onclick = async () => {
    want = b.dataset.k; press(tiles, b); window.Road?.set(want);
    const el = await layer(want); if (el.dataset.k !== want) return;
    [...layers.children].forEach(x => x.classList.toggle('on', x === el));
  });
  const near = new IntersectionObserver(async (es, o) => {
    if (!es.some(e => e.isIntersecting)) return; o.disconnect();
    for (const t of tiles) await layer(t.dataset.k);
  }, { rootMargin: '600px' });
  near.observe($('pick'));

  /* arena */
  const Y = 32, pad = n => String(n).padStart(2, '0');
  const E = {
    runner: { n: 'Runner', s: '3,000 triangles, 19 bones, 5 animations', a: [86, -69, 956, 1190], f: [86, -69, 956, 1190], sh: [559, 880, 330, 92], c: 24, m: [486, 320, 476, 616], l: [250, 760, 453, 989], tip: 'Drag to play the attack frame by frame' },
    crusher: { n: 'Crusher', s: '2,750 triangles, 11 bones, 5 animations', a: [213, 126, 1020, 1020], f: [358, 271, 730, 730], sh: [407, 806, 620, 150], c: 48, wrap: 1, m: [366, 380, 703, 520], l: [310, 700, 333, 1096], tip: 'Drag the enemy or the slider to turn it' },
    slime: { n: 'Slime', s: '1,587 triangles, 8 bones, 5 animations', a: [-59, 365, 1527, 694], f: [-59, 365, 1527, 694], sh: [382, 850, 720, 130], c: 24, m: [356, 446, 780, 524], l: [376, 634, 323, 1163], tip: 'Drag to play the attack frame by frame' }
  };
  const hero = $('hero3'), meshv = $('meshv'), mline = $('mline'), rng = $('rng'), slider = rng.parentElement, box = $('stagebox');
  const enemies = all('[data-enemy]'), skills = all('[data-skill]');
  const place = (el, [x, y, w, h]) => { for (const [k, v] of [['x', x], ['y', y + Y], ['w', w], ['h', h]]) el.style.setProperty('--' + k, v); };
  let who = 'crusher', mode = 'idle', pos = 0, token = 0, url;
  const blobs = {}, frames = {};
  const clip = k => blobs[k] ||= fetch(`a/${k}.webp`).then(r => r.ok ? r.blob() : Promise.reject()).catch(() => { delete blobs[k]; return null; });
  const getFrames = k => frames[k] ||= Array.from({ length: E[k].c }, (_, i) => { const im = new Image(); im.src = `a/f_${k}_${pad(i)}.webp`; return im; });
  /* fetch clips ahead of the click, one at a time */
  const MOVES = ['idle', 'attack', 'move', 'hit', 'defeat'];
  const warm = async list => { for (const e of list) for (const k of MOVES) await clip(`${e}_${k}`); };
  const bar = p => { pos = Math.min(1, Math.max(0, p)); slider.style.setProperty('--p', pos); rng.value = Math.round(pos * 1000); };

  async function play() {
    const t = ++token, e = E[who], mesh = mode === 'mesh';
    $('stip').textContent = mesh ? 'Slide to see the mesh' : e.tip;
    rng.setAttribute('aria-label', mesh ? 'Texture to mesh' : e.wrap ? 'Turn the enemy' : 'Attack, frame by frame');
    if (mesh) {
      await Promise.all([load(`a/m_${who}_tex.webp`), load(`a/m_${who}_mesh.webp`)]); if (t !== token) return;
      $('mt').src = `a/m_${who}_tex.webp`; $('mm').src = `a/m_${who}_mesh.webp`; place(meshv, e.m); place($('shd'), e.sh);
      hero.hidden = true; meshv.hidden = mline.hidden = false; bar(.5); split(); return;
    }
    const b = await clip(`${who}_${mode}`); if (t !== token) return;
    /* a new URL for the same data starts the clip from its first frame */
    const u = b ? URL.createObjectURL(b) : `a/${who}_${mode}.webp`, im = await load(u);
    if (t !== token) { if (b) URL.revokeObjectURL(u); return; }
    hero.src = im.src; place(hero, e.a); place($('shd'), e.sh); hero.alt = `${e.n}, ${mode} animation`;
    if (url) URL.revokeObjectURL(url); url = b ? u : null;
    hero.hidden = false; meshv.hidden = mline.hidden = true; bar(e.wrap ? .5 : 0);
  }
  function split() {
    const [mx, , mw] = E[who].m, [ly, lh, l0, l1] = E[who].l, x = l0 + 3 + (l1 - l0) * pos;
    /* the two pictures never overlap: colour on the left of the line, wireframe on the right */
    const c = Math.min(100, Math.max(0, (x - mx) / mw * 100));
    $('mm').style.clipPath = `inset(0 0 0 ${c}%)`; $('mt').style.clipPath = `inset(0 ${100 - c}% 0 0)`;
    place(mline, [x, ly, 6, lh]);
  }
  function scrub(p) {
    const e = E[who]; bar(e.wrap && mode !== 'mesh' ? ((p % 1) + 1) % 1 : p);
    if (mode === 'mesh') return split();
    const f = getFrames(who), n = e.wrap ? Math.floor(((pos + .5) % 1) * e.c) : Math.round(pos * (e.c - 1)), im = f[n];
    ++token;
    const put = () => { hero.src = im.src; place(hero, e.f); };
    if (mode !== 'scrub') { mode = 'scrub'; press(skills, null); }
    im.complete ? put() : (im.onload = () => { if (mode === 'scrub' && f[n] === im) put(); });
  }
  const faces = () => skills.forEach(b => { const k = b.dataset.skill; b.querySelector('img').src = k === 'mesh' ? `a/m_${who}_mesh.webp` : `a/s_${who}_${k}.webp`; });
  enemies.forEach(b => b.onclick = () => {
    who = b.dataset.enemy; mode = 'idle'; press(enemies, b); press(skills, skills[0]); faces();
    $('ename').textContent = $('ename').dataset.t = E[who].n; $('est').textContent = E[who].s; play(); getFrames(who); warm([who]);
  });
  skills.forEach(b => b.onclick = () => { mode = b.dataset.skill; press(skills, b); play(); });
  rng.oninput = () => scrub(Math.min(rng.value / 1000, E[who].wrap && mode !== 'mesh' ? .999 : 1));
  let sx = null, sp = 0;
  box.onpointerdown = e => { if (e.button) return; sx = e.clientX; sp = pos; box.setPointerCapture(e.pointerId); box.classList.add('drag'); };
  box.onpointermove = e => { if (sx === null || Math.abs(e.clientX - sx) < 4 && mode !== 'scrub') return; scrub(sp + (e.clientX - sx) / (box.clientWidth * (innerWidth > 900 ? .36 : .7))); };
  box.onpointerup = box.onpointercancel = () => { sx = null; box.classList.remove('drag'); };
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); getFrames('crusher'); warm(['crusher', 'runner', 'slime']); } }, { rootMargin: '1800px' }).observe(box);

  /* textured to wireframe */
  const K = window.WK, wr = $('wr');
  const wire = () => {
    const v = Math.min(1374, Math.max(66, wr.value * 1.44)), t = (v - 66) / 1308 * (K.length - 1), i = Math.min(K.length - 2, Math.floor(t)), q = t - i;
    const x = K[i][0] + (K[i + 1][0] - K[i][0]) * q, y = K[i][1] + (K[i + 1][1] - K[i][1]) * q, big = innerWidth <= 900 ? 80 : 50;
    const at = (el, l, tp) => { el.style.left = `calc(var(--u)*${l})`; if (tp) el.style.top = `calc(var(--u)*${tp})`; };
    $('wmesh').style.clipPath = `inset(8% 0 0 ${x / 14.4}%)`;
    at($('wline'), x);
    /* the line stops exactly at the front edge of the pedestal */
    $('wline').style.height = `calc(var(--u)*${(836 + 201 * Math.sqrt(Math.max(0, 1 - ((x - 720) / 660) ** 2)) - 150).toFixed(1)})`;
    $('wknob').style.left = x / 14.4 + '%'; $('wknob').style.top = y / 10.45 + '%';
    at($('wt'), x - big, y); at($('ww'), x + big, y);
    $('wt').style.opacity = x < big + 180 ? 0 : 1; $('ww').style.opacity = x > 1440 - big - 200 ? 0 : 1;
  };
  /* grass ridges drift a little while the page scrolls */
  const mixes = all('.mix').map(m => [m, [...m.querySelectorAll('.rg')]]); let q = 0;
  const drift = () => { q = 0; for (const [m, L] of mixes) { const b = m.getBoundingClientRect(); if (b.bottom < -300 || b.top > innerHeight + 300) continue; const c = Math.max(-1, Math.min(1, (b.top + b.height / 2 - innerHeight / 2) / innerHeight * 1.4)); for (const g of L) g.style.transform = `translateY(calc(var(--u)*${(c * g.dataset.d * 9).toFixed(1)}))`; } };
  addEventListener('scroll', () => q ||= requestAnimationFrame(drift), { passive: true }); drift();
  wr.oninput = wire; addEventListener('resize', wire); wire();
})();
