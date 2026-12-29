{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;

  // ——— Меню на телефоне
  const head = $('header'), nav = $('#nav'), menu = $('#menu');
  const open = on => { head.classList.toggle('open', on); menu.ariaExpanded = String(on); };
  menu.addEventListener('click', () => open(!head.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { open(false); menu.focus(); } });

  // ——— Логотип загружает страницу заново, с самого верха
  $('.logo').addEventListener('click', e => { e.preventDefault(); location.replace(location.pathname); });

  // ——— Прокрутка: белая шапка, текущий раздел в меню, кнопка «наверх»
  const langs = $$('[data-lang]');
  const links = [...nav.children].map(a => [a, $(a.hash)]);
  const up = $('#up'), contact = $('#contact');
  const update = () => {
    head.classList.toggle('solid', scrollY > 8);
    const end = scrollY > 8 && innerHeight + scrollY >= root.scrollHeight - 2;
    const now = end ? links.at(-1) : links.findLast(([, part]) => part.getBoundingClientRect().top < innerHeight * .4);
    for (const link of links) link[0].ariaCurrent = link === now ? 'true' : null;
    for (const a of langs) a.hash = now ? now[0].hash : ''; // другой язык откроется на том же разделе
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
    for (const e of $$('.hero h1, .hero .tag, .lead > *, .block h2, .intro p, .rows > li > *, .field, figcaption, .term, .person, .contact > *')) {
      const place = [...e.parentElement.children].indexOf(e);
      e.style.setProperty('--wait', `${e.closest('.rows, .terms, .team') ? place % 3 * 90 : 0}ms`); // соседи идут друг за другом
      e.classList.add('reveal');
      watch.observe(e);
    }
  }

  // ——— Копирование адреса
  const mail = $('#mail'), button = $('#copy');
  let timer;
  button.dataset.label = button.textContent;
  button.addEventListener('click', async () => {
    let done = 'copied';
    try { await navigator.clipboard.writeText(mail.textContent); }
    catch { done = 'select'; getSelection().selectAllChildren(mail); }
    button.textContent = button.dataset[done];
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = button.dataset.label; }, 2200);
  });

  update();
}
