/* pick a level for one tower, or for all six at once */
(() => {
  const fams = [...document.querySelectorAll('.fam')], all = [...document.querySelectorAll('.pill')], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let mine = false, timers = [];
  const mark = () => all.forEach(b => b.setAttribute('aria-pressed', fams.every(f => f.dataset.l === b.dataset.l)));
  const put = (f, l, quiet) => {
    l = String(l); if (f.dataset.l === l) return; f.dataset.l = l;
    f.querySelectorAll('.lvs button').forEach((b, i) => b.setAttribute('aria-pressed', i + 1 == l));
    f.querySelector('.ch').textContent = f.dataset['t' + l];
    /* the old tower stays until the picture of the new one is here */
    const ims = [...f.querySelectorAll('.st img')], im = ims[l - 1], swap = () => { if (f.dataset.l !== l) return; ims.forEach(x => x.classList.toggle('on', x === im)); f.classList.remove('go'); if (!quiet) { void f.offsetWidth; f.classList.add('go'); } };
    if (im.complete && im.naturalWidth) swap(); else { im.loading = 'eager'; im.decode().catch(() => { }).then(swap); }
    mark();
  };
  const wave = l => fams.forEach((f, i) => timers.push(setTimeout(() => put(f, l), still ? 0 : i * 80)));
  const stop = () => { mine = true; timers.forEach(clearTimeout); timers = []; };
  fams.forEach(f => f.querySelectorAll('.lvs button').forEach((b, i) => b.onclick = () => { stop(); put(f, i + 1); }));
  all.forEach(b => b.onclick = () => { stop(); wave(b.dataset.l); });
  mark();
  /* the first time the block comes into view all six grow from level 1 to level 3, then the visitor plays */
  const box = document.querySelector('.six');
  if (!still && 'IntersectionObserver' in window) {
    new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); document.querySelectorAll('.fam img').forEach(i => i.loading = 'eager'); if (!mine && box.getBoundingClientRect().top > innerHeight * .8) fams.forEach(f => put(f, 1, true)); }, { rootMargin: '700px' }).observe(box);
    new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); if (mine || fams[0].dataset.l !== '1') return; timers.push(setTimeout(() => wave(2), 700), setTimeout(() => wave(3), 1900)); }, { threshold: .35 }).observe(box);
  }
})();
