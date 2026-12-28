{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, copy = window.KIRO_COPY;

  // ——— Языки: арабский забираем из разметки
  copy.ar = { title: document.title, description: $('meta[name=description]').content, copied: 'تم النسخ', select: 'حدّده وانسخه' };
  // список <ul> хранится массивом, всё остальное — строкой
  const read = e => e.tagName === 'UL' ? [...e.children].map(li => li.textContent) : e.textContent;
  const write = (e, v) => { if (e.tagName === 'UL') [...e.children].forEach((li, i) => { li.textContent = v[i]; }); else e.textContent = v; };
  $$('[data-t]').forEach(e => { copy.ar[e.dataset.t] = read(e); });
  $$('[data-t-label]').forEach(e => { copy.ar[e.dataset.tLabel] = e.ariaLabel; });
  let lang = 'ar';
  const setLang = next => {
    if (!copy[next]) return;
    lang = next;
    const t = copy[lang];
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t.title; $('meta[name=description]').content = t.description;
    $$('[data-t]').forEach(e => write(e, t[e.dataset.t]));
    $$('[data-t-label]').forEach(e => { e.ariaLabel = t[e.dataset.tLabel]; });
    $$('[data-lang]').forEach(b => { b.ariaPressed = String(b.dataset.lang === lang); });
    try { localStorage.setItem('kiro-lang', lang); } catch {}
  };

  // ——— Шапка: белая после начала прокрутки, на телефоне раскрывается меню
  const head = $('header'), menu = $('#menu');
  const paint = () => head.classList.toggle('solid', scrollY > 8);
  // в меню выделен раздел, который сейчас на экране
  const links = [...document.querySelectorAll('#nav a')].map(a => [a, $(a.hash)]);
  const mark = () => {
    const end = scrollY > 8 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const now = end ? links.at(-1) : links.findLast(([, part]) => part.getBoundingClientRect().top < innerHeight * .4);
    for (const [a] of links) a === now?.[0] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  };
  mark();
  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  const open = on => { head.classList.toggle('open', on); menu.ariaExpanded = String(on); };
  menu.addEventListener('click', () => open(!head.classList.contains('open')));
  $('#nav').addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { open(false); menu.focus(); } });
  addEventListener('scroll', paint, { passive: true });
  paint();

  // ——— Наверх: видна после первого экрана, на тёмном блоке меняет цвет
  const up = $('#up'), contact = $('#contact');
  const lift = () => {
    up.classList.toggle('on', scrollY > innerHeight * .6);
    up.classList.toggle('deep', contact.getBoundingClientRect().top < up.getBoundingClientRect().top + up.offsetHeight / 2);
  };
  addEventListener('scroll', lift, { passive: true });
  addEventListener('resize', lift);
  up.addEventListener('click', () => scrollTo({ top: 0 })); // плавность задаёт scroll-behavior
  lift();

  // ——— Контакт
  let timer;
  $('#copy').addEventListener('click', async e => {
    const b = e.currentTarget;
    let ok = true;
    try { await navigator.clipboard.writeText($('#mail').textContent); }
    catch { ok = false; getSelection().selectAllChildren($('#mail')); }
    b.textContent = copy[lang][ok ? 'copied' : 'select'];
    clearTimeout(timer);
    timer = setTimeout(() => { b.textContent = copy[lang].copy; }, 2200);
  });

  $$('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  let saved = null;
  try { saved = localStorage.getItem('kiro-lang'); } catch {}
  setLang(saved || 'ar');
}
