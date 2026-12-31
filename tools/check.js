// Проверка сайта: node tools/check.js http://localhost:8123/
// Нужен Playwright. Снимки ложатся в shots/. При ошибке код выхода 1.
const { chromium } = require('playwright');
const url = process.argv[2];
const pages = { ar: '', en: 'en/', ru: 'ru/' };
const proxy = url.startsWith('https') && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
const sizes = [[1920, 950], [1920, 721], [1920, 761], [1440, 900], [1366, 610], [1280, 640], [1000, 800], [820, 1100], [390, 844], [390, 660], [360, 640]];

const check = async (browser, [width, height]) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: width < 500 });
  const errors = [], fail = (lang, text) => errors.push(`${width}x${height} ${lang}: ${text}`);
  page.on('pageerror', e => fail('-', e.message));
  page.on('response', r => { if (r.status() > 399) fail('-', `${r.status()} ${r.url()}`); });
  await page.goto(url);
  for (const lang in pages) {
    await page.click(`[data-lang=${lang}]`);
    await page.waitForURL(u => u.pathname === new URL(url + pages[lang]).pathname);
    if (await page.evaluate(() => document.documentElement.lang) !== lang) fail(lang, 'открылся другой язык');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `shots/${width}x${height}-${lang}.png`, fullPage: true });
    const { wide, empty } = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth - innerWidth,
      empty: [...document.querySelectorAll('h1, h2, h3, p, li, nav a, .btn')].map(e => e.textContent || e.ariaLabel).filter(text => !text || text.includes('undefined')).length,
    }));
    if (wide > 0) fail(lang, `страница шире экрана на ${wide}px`);
    if (empty) fail(lang, `пустых текстов: ${empty}`);
    for (const id of ['services', 'cases', 'approach', 'team', 'contact']) {
      if (width <= 860) await page.click('#menu');
      await page.click(`#nav a[href="#${id}"]`);
      await page.waitForFunction(hash => document.querySelector('#nav [aria-current]')?.hash === hash, `#${id}`, { timeout: 2000 }).catch(() => {});
      const { top, left, current } = await page.evaluate(part => ({
        top: Math.round(document.querySelector(`#${part} h2`).getBoundingClientRect().top),
        left: Math.round(document.documentElement.scrollHeight - innerHeight - scrollY),
        current: document.querySelector('#nav [aria-current]')?.hash,
      }), id);
      if (top < 72 || top > height) fail(lang, `${id}: заголовок не на экране, ${top}px`);
      if (current !== `#${id}`) fail(lang, `${id}: в меню выделен ${current}`);
      if (id === 'contact' && left > 1) fail(lang, `до низа страницы не хватает ${left}px`);
    }
    for (const row of await page.locator('.rows details').all()) {
      await row.locator('summary').click();
      if (!await row.locator('ul').isVisible()) fail(lang, 'услуга не раскрылась');
    }
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail(lang, 'раскрытые услуги шире экрана');
    await page.click('#up');
    const back = await page.waitForFunction(() => scrollY === 0, null, { timeout: 2000 }).catch(() => null);
    if (!back) fail(lang, 'кнопка «наверх» не вернула к началу');
  }
  await page.close();
  return errors;
};

// то, что читают поисковики: без скриптов, как в исходном коде страницы
const checkSeo = async browser => {
  const context = await browser.newContext({ javaScriptEnabled: false }), page = await context.newPage(), errors = [];
  for (const lang in pages) {
    await page.goto(url + pages[lang]);
    const get = (css, name) => page.locator(css).evaluateAll((all, attr) => all.map(e => attr ? e.getAttribute(attr) : e.textContent), name);
    const [title] = await get('title'), [about] = await get('meta[name=description]', 'content');
    const [canonical] = await get('link[rel=canonical]', 'href'), langs = await get('link[hreflang]', 'hreflang');
    if (title.length < 30 || title.length > 70) errors.push(`${lang}: длина заголовка ${title.length}`);
    if (about.length < 100 || about.length > 180) errors.push(`${lang}: длина описания ${about.length}`);
    if (!canonical.endsWith(`/${pages[lang]}`)) errors.push(`${lang}: canonical ${canonical}`);
    if (langs.join() !== 'ar,en,ru,x-default') errors.push(`${lang}: hreflang ${langs}`);
    if ((await get('h1')).length !== 1) errors.push(`${lang}: главный заголовок не один`);
    const graph = JSON.parse((await get('script[type="application/ld+json"]'))[0])['@graph'].map(e => e['@type']).join();
    if (graph !== 'Organization,WebSite,WebPage') errors.push(`${lang}: разметка для поиска ${graph}`);
    if ((await get('meta[name=robots]')).length) errors.push(`${lang}: страница закрыта от поисковиков`);
    if ((await page.content()).includes('\u00ad')) errors.push(`${lang}: скрытый перенос внутри слова`);
    const image = await context.request.get(`${url}og/${lang}.jpg`);
    if (!image.ok()) errors.push(`${lang}: нет картинки для карточки`);
    else if ((await image.body()).length > 300e3) errors.push(`${lang}: картинка для карточки тяжелее 300 КБ, WhatsApp может её не показать`);
  }
  await context.close();
  return errors;
};

(async () => {
  const browser = await chromium.launch({ proxy });
  const errors = (await Promise.all([checkSeo(browser), ...sizes.map(size => check(browser, size))])).flat();
  await browser.close();
  console.log(errors.length ? errors.join('\n') : `Всё в порядке: ${sizes.length} размеров, 3 языка, разметка для поиска`);
  process.exitCode = errors.length ? 1 : 0;
})();
