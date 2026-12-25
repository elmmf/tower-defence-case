// Questions for the designer: a side window. Answers live in this browser only, the button copies them as text.
window.QUESTIONS = [
  ['Пост, работы 1 и 2', 'post-v21-a', [
    { id: 'post-pick', q: 'Какой вариант берём?', o: ['А, название снизу', 'Б, название сверху', 'Оба не то'], pics: ['m/post_v21_a.webp', 'm/post_v21_b.webp'] },
    { id: 'post-eye', q: 'Что первым бросается в глаза? Должны быть крашер и название.' },
    { id: 'post-logo', q: 'Нужен ли на посте логотип студии?', o: ['Да', 'Нет'] }]],
  ['Карусель, работа 3', 'carousel-v20', [
    { id: 'car-set', q: 'Слайды 1 и 5 на закате, у остальных простой фон. Это смотрится как один набор?', o: ['Да', 'Нет'] },
    { id: 'car-air', q: 'На каких слайдах не хватает воздуха?', o: ['1', '2', '3', '4', '5', '6', '7'], many: true },
    { id: 'car-pack', q: 'Слайд 7: сразу понятно, где полный пак, а где бесплатный?', o: ['Да', 'Нет'] }]],
  ['Reels, работа 4', 'reels-v5-video', [
    { id: 'reel-num', q: 'Цифры 6 и 3 читаются с первого взгляда?', o: ['Да', 'Нет'] },
    { id: 'reel-fly', q: 'Переходы между локациями теперь плавные?', o: ['Да', 'Нет'] }]],
  ['Реклама «Волна грибов», работа 5', 'ad-wave-v5', [
    { id: 'ad-clear', q: 'Без слов понятно, что происходит?', o: ['Да', 'Нет'] },
    { id: 'ad-bore', q: 'На какой секунде становится скучно?' }]],
  ['Всё вместе', '', [
    { id: 'all-ai', q: 'Где заметно, что картинку рисовала нейросеть?' },
    { id: 'all-one', q: 'Какая работа выбивается из общего стиля?', o: ['1', '2', '3', '4', '5', 'Никакая'], many: true },
    { id: 'all-first', q: 'Если успеваем исправить только одно, что это?' }]],
  ['Самый важный вопрос', '', [
    { id: 'vlados', q: 'Насколько ты любишь Владоса от 1 до 10?', o: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], low: 'Ты лох' }]]
];
(() => {
  const K = 'creative-pack-questions-v1', $ = (t, p = {}, ...c) => { const e = Object.assign(document.createElement(t), p); e.append(...c); return e; };
  let S = {}; try { S = JSON.parse(localStorage.getItem(K)) || {}; } catch { }
  const all = QUESTIONS.flatMap(g => g[2]), done = q => { const a = S[q.id] || {}; return !!((a.o || []).length || (a.t || '').trim()); };
  const open = document.getElementById('ask'), box = document.getElementById('qs'), sum = $('span', { className: 'qn' });
  const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch { } count(); };
  const count = () => { const n = all.filter(done).length; sum.textContent = `Ответов ${n} из ${all.length}`; open.querySelector('span').textContent = `${n}/${all.length}`; };
  const dlg = $('dialog', { className: 'low' }); document.body.append(dlg);
  function shame(q, paint) {
    const fix = $('button', { type: 'button', textContent: 'Исправить на 10', onclick: () => { S[q.id] = { ...S[q.id], o: ['10'] }; paint(); save(); dlg.close(); } }), no = $('button', { type: 'button', className: 'no', textContent: 'Закрыть', onclick: () => dlg.close() });
    dlg.replaceChildren($('p', { id: 'low-t', textContent: q.low }), $('div', {}, fix, no)); dlg.setAttribute('aria-labelledby', 'low-t'); dlg.showModal();
  }
  const body = $('div', { className: 'qb' }); let k = 0;
  QUESTIONS.forEach(([name, ref, list]) => {
    const h = $('h3', { textContent: name }); body.append(h);
    if (ref) body.append($('button', { type: 'button', className: 'go', textContent: 'Показать работу', onclick: () => { if (matchMedia('(max-width:820px)').matches) toggle(false); document.querySelector('.tabs [data-f=all]').click(); document.getElementById(ref).scrollIntoView({ behavior: 'smooth', block: 'start' }); } }));
    list.forEach(q => {
      const d = $('div', { className: 'qi' }), p = $('p', { id: 'q-' + q.id, textContent: `${++k}. ${q.q}` }); q.n = k; d.append(p);
      if (q.o) {
        const r = $('div', { className: 'op' + (q.pics ? ' pics' : '') }); r.setAttribute('role', 'group'); r.setAttribute('aria-labelledby', p.id);
        const bs = q.o.map((o, n) => $('button', { type: 'button', onclick: () => { let a = (S[q.id] || {}).o || []; a = a.includes(o) ? a.filter(x => x !== o) : q.many ? [...a, o] : [o]; S[q.id] = { ...S[q.id], o: a }; paint(); save(); if (q.low && a.length && +a[0] < 10) shame(q, paint); } }, ...(q.pics && q.pics[n] ? [$('img', { src: q.pics[n], alt: '', width: 1080, height: 1350, loading: 'lazy' })] : []), o));
        const paint = () => bs.forEach((b, n) => b.setAttribute('aria-pressed', ((S[q.id] || {}).o || []).includes(q.o[n]))); r.append(...bs); d.append(r); paint();
      }
      const t = $('textarea', { placeholder: q.o ? 'Почему, что поправить' : 'Ответ', value: (S[q.id] || {}).t || '', rows: 2, oninput: () => { S[q.id] = { ...S[q.id], t: t.value }; save(); } }); t.setAttribute('aria-labelledby', p.id); d.append(t); body.append(d);
    });
  });
  const x = $('button', { type: 'button', className: 'x', innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', onclick: () => toggle(false) }); x.setAttribute('aria-label', 'Закрыть вопросы');
  const cp = $('button', { type: 'button', className: 'cp', textContent: 'Скопировать ответы', onclick: async () => {
    const t = 'Creative Pack, ответы дизайнера:\n' + QUESTIONS.map(([n, , l]) => `\n${n}\n` + l.map(q => { const a = S[q.id] || {}, v = [(q.o || []).filter(o => (a.o || []).includes(o)).join(', '), (a.t || '').trim()].filter(Boolean).join('. '); return `${q.n}. ${q.q} — ${v || 'нет ответа'}`; }).join('\n')).join('\n');
    try { await navigator.clipboard.writeText(t); cp.textContent = 'Скопировано'; } catch { prompt('Скопируй текст:', t); } setTimeout(() => cp.textContent = 'Скопировать ответы', 2000); } });
  box.append($('div', { className: 'qh' }, $('h2', { textContent: 'Вопросы дизайнеру' }), x), $('p', { className: 'ql', textContent: 'Ответь на то, что хочешь. Ответы хранятся только в этом браузере: в конце скопируй их и пришли в чат.' }), body, $('div', { className: 'qf' }, sum, cp));
  function toggle(v) { box.hidden = !v; document.body.classList.toggle('asking', v); open.setAttribute('aria-expanded', v); (v ? x : open).focus({ preventScroll: true }); }
  open.onclick = () => toggle(box.hidden); addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.open && !box.hidden) toggle(false); });
  count();
})();
