{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, copy = window.KIRO_COPY;

  // ——— Языки: арабский забираем из разметки
  // список <ul> хранится массивом, всё остальное — строкой
  const read = e => e.tagName === 'UL' ? [...e.children].map(li => li.textContent) : e.textContent;
  const write = (e, v) => { if (e.tagName === 'UL') [...e.children].forEach((li, i) => { li.textContent = v[i]; }); else e.textContent = v; };
  const texts = $$('[data-t]'), labels = $$('[data-t-label]'), langs = $$('[data-lang]');
  const about = $('meta[name=description]'), logos = $$('.logo use, .mark use');
  copy.ar = { title: document.title, description: about.content, copied: 'تم النسخ', select: 'حدّده وانسخه' };
  for (const e of texts) copy.ar[e.dataset.t] = read(e);
  for (const e of labels) copy.ar[e.dataset.tLabel] = e.ariaLabel;
  let t = copy.ar;
  const setLang = lang => {
    if (!copy[lang]) return;
    t = copy[lang];
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t.title;
    about.content = t.description;
    for (const e of texts) write(e, t[e.dataset.t]);
    for (const e of labels) e.ariaLabel = t[e.dataset.tLabel];
    for (const b of langs) b.ariaPressed = String(b.dataset.lang === lang);
    for (const e of logos) e.setAttribute('href', lang === 'ar' ? '#logo' : '#logo-latin');
    try { localStorage.setItem('kiro-lang', lang); } catch {}
  };
  for (const b of langs) b.addEventListener('click', () => { setLang(b.dataset.lang); update(); });

  // ——— Меню на телефоне
  const head = $('header'), nav = $('#nav'), menu = $('#menu');
  const open = on => { head.classList.toggle('open', on); menu.ariaExpanded = String(on); };
  menu.addEventListener('click', () => open(!head.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { open(false); menu.focus(); } });

  // ——— Логотип загружает страницу заново, с самого верха
  $('.logo').addEventListener('click', e => { e.preventDefault(); location.replace(location.pathname); });

  // ——— Прокрутка: белая шапка, текущий раздел в меню, кнопка «наверх»
  const links = [...nav.children].map(a => [a, $(a.hash)]);
  const up = $('#up'), contact = $('#contact');
  const update = () => {
    head.classList.toggle('solid', scrollY > 8);
    const end = scrollY > 8 && innerHeight + scrollY >= root.scrollHeight - 2;
    const now = end ? links.at(-1) : links.findLast(([, part]) => part.getBoundingClientRect().top < innerHeight * .4);
    for (const link of links) link[0].ariaCurrent = link === now ? 'true' : null;
    up.classList.toggle('on', scrollY > innerHeight * .6);
    up.classList.toggle('deep', contact.getBoundingClientRect().top < up.getBoundingClientRect().top + up.offsetHeight / 2);
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  up.addEventListener('click', () => scrollTo({ top: 0 })); // плавность задаёт scroll-behavior

  // ——— Появление: блоки всплывают, входя на экран, и растворяются, уходя с него в любую сторону
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const watch = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        target.classList.toggle('away', !isIntersecting);
        target.classList.toggle('over', !isIntersecting && boundingClientRect.top < innerHeight / 2);
      }
    }, { root: document, rootMargin: '-130px 0px -8%' });
    for (const e of $$('.hero h1, .lead > *, .block h2, .intro p, .rows > li > *, .field, figcaption, .term, .contact > *')) {
      const place = [...e.parentElement.children].indexOf(e);
      e.style.setProperty('--wait', `${e.closest('.rows, .terms') ? place % 3 * 90 : 0}ms`); // соседи идут друг за другом
      e.classList.add('reveal');
      watch.observe(e);
    }
  }

  // ——— Копирование адреса
  const mail = $('#mail'), button = $('#copy');
  let timer;
  button.addEventListener('click', async () => {
    let done = 'copied';
    try { await navigator.clipboard.writeText(mail.textContent); }
    catch { done = 'select'; getSelection().selectAllChildren(mail); }
    button.textContent = t[done];
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = t.copy; }, 2200);
  });

  let saved;
  try { saved = localStorage.getItem('kiro-lang'); } catch {}
  setLang(saved || 'ar');
  update();
}
