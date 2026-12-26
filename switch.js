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
  // the round button: goes down to the talk on the main page, follows the reader on all four
  const root = document.currentScript?.src.replace(/switch\.js.*/, '') || './', at = document.getElementById('talk');
  const g = document.createElement('a'); g.className = 'tk'; g.href = at ? '#talk' : root + '#talk'; g.setAttribute('aria-label', 'Watch the video presentation');
  g.innerHTML = `<b>Watch the presentation</b><i><img src="${root}xmas/face.webp" alt="" width="184" height="184"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></i>`; document.body.append(g);
  const small = () => { g.classList.toggle('min', innerHeight < 560 || scrollY > (innerWidth > 900 ? innerHeight * .5 : 60)); if (at) g.classList.toggle('off', at.getBoundingClientRect().top < innerHeight * .75); }; small(); addEventListener('scroll', small, { passive: true });
  if (at) {
    g.onclick = e => { e.preventDefault(); at.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); history.replaceState(null, '', '#talk'); };
  }
})();
