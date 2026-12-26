(() => {
  const K = 'creative-pack-v1', $ = (t, p = {}, ...c) => { const e = Object.assign(document.createElement(t), p); e.append(...c); return e; };
  let S = {}; try { S = JSON.parse(localStorage.getItem(K)) || {}; } catch { }
  const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch { } count(); };
  const list = document.getElementById('list'), tabs = [...document.querySelectorAll('.tabs button')], bar = document.getElementById('sum'), empty = document.getElementById('empty'); let filter = 'all';
  const st = i => (S[i.id] || {}).v || 'wait', els = {}, heads = [];
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  function media(i) {
    if (i.type === 'video') return $('div', { className: 'med' }, $('video', { src: i.src, poster: i.poster, controls: true, playsInline: true, preload: 'none', width: 720, height: 1280 }));
    if (i.type === 'image') return $('div', { className: 'med' }, $('img', { src: i.src, alt: i.title, width: 1080, height: 1350 }));
    if (i.type === 'page') { const p = $('div', { className: 'pg', tabIndex: 0 }, ...i.src.map((s, n) => $('a', { href: s, target: '_blank', rel: 'noopener' }, $('img', { src: s, alt: `${i.title}, часть ${n + 1}`, width: 1400, height: i.h[n], loading: n ? 'lazy' : 'eager' })))); p.setAttribute('role', 'region'); p.setAttribute('aria-label', i.title); return $('div', { className: 'med' }, p); }
    if (i.type === 'plan') return $('div', { className: 'med' }, $('ol', {}, ...i.plan.map(([t, d, q]) => $('li', {}, $('time', { textContent: t }), $('div', {}, d, ...(q ? [$('q', { textContent: q, lang: 'en' })] : []))))));
    const sl = $('div', { className: 'sl', tabIndex: 0 }, ...i.src.map((s, n) => $('img', { src: s, alt: `Слайд ${n + 1}`, width: 1080, height: 1350, loading: n ? 'lazy' : 'eager' })));
    const n = $('span', { textContent: `Слайд 1 из ${i.src.length}` }), go = d => sl.scrollBy({ left: d * sl.clientWidth, behavior: 'smooth' });
    sl.addEventListener('scroll', () => n.textContent = `Слайд ${Math.round(sl.scrollLeft / sl.clientWidth) + 1} из ${i.src.length}`, { passive: true });
    const b = (t, l, d) => { const e = $('button', { type: 'button', textContent: t, onclick: () => go(d) }); e.setAttribute('aria-label', l); return e; };
    return $('div', { className: 'med' }, sl, $('div', { className: 'nav' }, b('←', 'Предыдущий слайд', -1), n, b('→', 'Следующий слайд', 1)));
  }
  let g = '';
  ITEMS.forEach(i => {
    if (i.group !== g) { g = i.group; const h = $('h2', { textContent: g }); h.g = g; heads.push(h); list.append(h); }
    const y = $('button', { type: 'button', className: 'y', innerHTML: icon('M4 13l5 5L20 6') + 'Беру' }), n = $('button', { type: 'button', className: 'n', innerHTML: icon('M6 6l12 12M18 6 6 18') + 'Не то' });
    const t = $('textarea', { placeholder: 'Что поправить', value: (S[i.id] || {}).c || '', oninput: () => { S[i.id] = { ...S[i.id], c: t.value }; save(); } }); t.setAttribute('aria-label', 'Комментарий: ' + i.title);
    const paint = () => { const v = st(i); y.setAttribute('aria-pressed', v === 'ok'); n.setAttribute('aria-pressed', v === 'no'); el.classList.toggle('ok', v === 'ok'); el.classList.toggle('no', v === 'no'); };
    const vote = v => { S[i.id] = { ...S[i.id], v: st(i) === v ? 'wait' : v }; paint(); save(); };
    y.onclick = () => vote('ok'); n.onclick = () => vote('no');
    const info = $('div', { className: 'info' }, ...(i.best ? [$('span', { className: 'best', textContent: 'Советую этот' })] : []), $('h3', { textContent: i.title }), $('p', { className: 'meta', textContent: i.meta }), $('p', { textContent: i.note }), $('div', { className: 'vote' }, y, n), t);
    if (i.caption) info.append($('details', {}, $('summary', { textContent: 'Подпись к посту' }), $('div', { className: 'cap', lang: 'en', textContent: i.caption })));
    if (i.more) info.append($('details', { open: true }, $('summary', { textContent: i.more[0] }), $('ul', {}, ...i.more[1].map(t => $('li', { textContent: t })))));
    const el = $('article', { className: 'it ' + (i.type === 'plan' ? 'plan' : ''), id: i.id }, media(i), info); els[i.id] = el; list.append(el); paint();
  });
  function count() {
    const c = { all: ITEMS.length, wait: 0, ok: 0, no: 0 }; ITEMS.forEach(i => c[st(i)]++);
    tabs.forEach(b => b.querySelector('span').textContent = c[b.dataset.f]); bar.textContent = `Решено ${c.ok + c.no} из ${c.all}`;
  }
  function show() {
    let k = 0; ITEMS.forEach(i => { const v = filter === 'all' || st(i) === filter; els[i.id].hidden = !v; k += v; });
    heads.forEach(h => h.hidden = !ITEMS.some(i => i.group === h.g && !els[i.id].hidden)); empty.hidden = k > 0;
    tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filter));
  }
  tabs.forEach(b => b.onclick = () => { filter = b.dataset.f; show(); });
  const cp = document.getElementById('copy');
  cp.onclick = async () => {
    const m = { ok: '✓ беру', no: '✗ не то', wait: '… не решил' }, t = 'Creative Pack, мои решения:\n' + ITEMS.map(i => `${m[st(i)]}: ${i.title} [${i.id}]` + ((S[i.id] || {}).c ? ` — ${S[i.id].c.trim()}` : '')).join('\n');
    try { await navigator.clipboard.writeText(t); cp.textContent = 'Скопировано'; } catch { prompt('Скопируй текст:', t); }
    setTimeout(() => cp.textContent = 'Скопировать решения', 2000);
  };
  count(); show();
})();
