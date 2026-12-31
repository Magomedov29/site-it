// Проверка сайта: node tools/check.js http://localhost:8123/
// Нужен Playwright. Снимки ложатся в shots/. При ошибке код выхода 1.
const { chromium } = require('playwright');
const url = process.argv[2];
const pages = { ar: '', en: 'en/', ru: 'ru/' };
const services = ['sites', 'apps', 'chatbots', 'automation'];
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
  const seen = new Set();
  for (const dir in pages) for (const slug of ['', ...services.map(name => `${name}/`)]) {
    const lang = `${dir} /${slug}`, file = pages[dir] + slug;
    await page.goto(url + file);
    const get = (css, name) => page.locator(css).evaluateAll((all, attr) => all.map(e => attr ? e.getAttribute(attr) : e.textContent), name);
    const [title] = await get('title'), [about] = await get('meta[name=description]', 'content');
    const [canonical] = await get('link[rel=canonical]', 'href'), langs = await get('link[hreflang]', 'hreflang');
    if (title.length < 30 || title.length > 70) errors.push(`${lang}: длина заголовка ${title.length}`);
    if (about.length < 100 || about.length > 180) errors.push(`${lang}: длина описания ${about.length}`);
    if (!canonical.endsWith(`.com/${file}`)) errors.push(`${lang}: canonical ${canonical}`);
    if (langs.join() !== 'ar,en,ru,x-default') errors.push(`${lang}: hreflang ${langs}`);
    if (seen.has(title) || seen.has(about)) errors.push(`${lang}: заголовок или описание повторяется`);
    seen.add(title).add(about);
    if ((await get('h1')).length !== 1) errors.push(`${lang}: главный заголовок не один`);
    const graph = JSON.parse((await get('script[type="application/ld+json"]'))[0])['@graph'].map(e => e['@type']).join();
    if (graph !== `Organization,WebSite,WebPage${slug && ',Service,BreadcrumbList,FAQPage'}`) errors.push(`${lang}: разметка для поиска ${graph}`);
    if ((await get('meta[name=robots]')).length) errors.push(`${lang}: страница закрыта от поисковиков`);
    if ((await page.content()).includes('\u00ad')) errors.push(`${lang}: скрытый перенос внутри слова`);
    const image = await context.request.get(`${url}og/${dir}.jpg`);
    if (!image.ok()) errors.push(`${lang}: нет картинки для карточки`);
    else if ((await image.body()).length > 300e3) errors.push(`${lang}: картинка для карточки тяжелее 300 КБ, WhatsApp может её не показать`);
  }
  await context.close();
  return errors;
};

// страницы услуг: ссылка с главной, языки, вопросы, возврат к услугам
const checkServices = async (browser, width) => {
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' }), errors = [];
  page.on('pageerror', e => errors.push(`${width} ${page.url()}: ${e.message}`));
  page.on('response', r => { if (r.status() > 399) errors.push(`${r.status()} ${r.url()}`); });
  const at = file => page.waitForURL(u => u.pathname === new URL(url + file).pathname);
  for (const name of services) {
    await page.goto(url);
    await page.locator('.rows details', { has: page.locator(`a[href="${name}/"]`) }).locator('summary').click();
    await page.click(`a.more[href="${name}/"]`);
    for (const lang in pages) {
      const fail = text => errors.push(`${width} ${lang} ${name}: ${text}`);
      await page.click(`[data-lang=${lang}]`);
      await at(`${pages[lang]}${name}/`);
      await page.evaluate(() => document.fonts.ready);
      for (const row of await page.locator('#faq details').all()) {
        await row.locator('summary').click();
        if (!await row.locator('p').isVisible()) fail('ответ не раскрылся');
      }
      const { wide, cut } = await page.evaluate(() => ({
        wide: document.documentElement.scrollWidth - innerWidth,
        cut: [...document.querySelectorAll('h1, h2, h3, .btn')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent),
      }));
      if (wide > 0) fail(`страница шире экрана на ${wide}px`);
      if (cut.length) fail(`не помещается: ${cut}`);
      await page.screenshot({ path: `shots/${name}-${width}-${lang}.png`, fullPage: true });
    }
    await page.click('.back');
    await at(pages.ru);
    const top = await page.waitForFunction(() => { const y = document.querySelector('#services h2').getBoundingClientRect().top; return y > 72 && y < innerHeight; }, null, { timeout: 2000 }).catch(() => null);
    if (!top) errors.push(`${width} ${name}: возврат не показал услуги`);
  }
  await page.close();
  return errors;
};

(async () => {
  const browser = await chromium.launch({ proxy });
  const errors = (await Promise.all([checkSeo(browser), ...[320, 390, 900, 1440].map(width => checkServices(browser, width)), ...sizes.map(size => check(browser, size))])).flat();
  await browser.close();
  console.log(errors.length ? errors.join('\n') : `Всё в порядке: ${sizes.length} размеров, 3 языка, ${services.length} страницы услуг, разметка для поиска`);
  process.exitCode = errors.length ? 1 : 0;
})();
