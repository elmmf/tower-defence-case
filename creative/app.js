// carousel: arrows, mouse drag; films: play on screen without sound, the sound is one tap away
(() => {
  const row = document.getElementById('row'), ar = [...document.querySelectorAll('.ar button')], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const step = () => row.firstElementChild.getBoundingClientRect().width, max = () => row.scrollWidth - row.clientWidth;
  const paint = () => { ar[0].disabled = row.scrollLeft < 4; ar[1].disabled = row.scrollLeft > max() - 4; };
  const go = d => row.scrollTo({ left: (Math.round(row.scrollLeft / step()) + d) * step(), behavior: calm ? 'auto' : 'smooth' });
  ar.forEach(b => b.onclick = () => go(+b.dataset.d));
  row.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(d); } });
  row.addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); paint();
  let x = null, s = 0;
  row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x = e.clientX; s = row.scrollLeft; row.classList.add('dr'); row.setPointerCapture(e.pointerId); });
  row.addEventListener('pointermove', e => { if (x !== null) row.scrollLeft = s - (e.clientX - x); });
  const up = () => { if (x === null) return; x = null; row.classList.remove('dr'); }; row.addEventListener('pointerup', up); row.addEventListener('pointercancel', up);
  const V = [...document.querySelectorAll('.film')].map(f => ({ v: f.querySelector('video'), p: f.querySelector('.pl'), s: f.querySelector('.so'), off: calm }));
  V.forEach(o => {
    const { v, p, s } = o, on = () => { p.textContent = v.paused ? 'Play' : 'Pause'; s.textContent = v.muted ? 'Sound on' : 'Sound off'; s.setAttribute('aria-pressed', !v.muted); };
    ['play', 'pause', 'volumechange'].forEach(e => v.addEventListener(e, on)); on();
    p.onclick = () => { o.off = !v.paused; v.paused ? v.play().catch(() => { }) : v.pause(); };
    s.onclick = () => { const m = !v.muted; V.forEach(q => q.v.muted = true); v.muted = m; if (!m) { v.currentTime = 0; o.off = false; v.play().catch(() => { }); } };
    new IntersectionObserver(e => { if (e[0].isIntersecting) { if (!o.off) v.play().catch(() => { }); } else v.pause(); }, { threshold: .25 }).observe(v);
  });
})();
