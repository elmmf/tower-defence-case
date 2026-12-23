// the switch hides while you scroll down and comes back when you scroll up; links work without this file
(() => {
  const s = document.querySelector('.sw'); if (!s) return;
  let y = scrollY;
  addEventListener('scroll', () => { const n = Math.max(0, scrollY); if (Math.abs(n - y) < 6) return; s.classList.toggle('up', n > y && n > 160); y = n; }, { passive: true });
  // the other two pages are fetched early, so the change is instant
  const get = a => { if (a.dataset.p || a.hasAttribute('aria-current')) return; a.dataset.p = 1; const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.append(l); };
  s.querySelectorAll('a').forEach(a => { a.addEventListener('pointerenter', () => get(a)); a.addEventListener('touchstart', () => get(a), { passive: true }); });
  // some phones hold autoplay until the video is on screen
  const v = document.querySelector('.in video');
  if (v && !matchMedia('(prefers-reduced-motion:reduce)').matches) new IntersectionObserver(e => e[0].isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(v);
  else if (v) { v.autoplay = false; v.pause(); v.controls = true; }
})();
