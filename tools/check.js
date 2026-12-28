// Проверка сайта: node tools/check.js http://localhost:8123/
// Нужен Playwright. Снимки ложатся в shots/. При ошибке код выхода 1.
const { chromium } = require('playwright');
const url = process.argv[2];
const proxy = url.startsWith('https') && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
const sizes = [[1920, 950], [1920, 721], [1440, 900], [1366, 610], [1280, 640], [1000, 800], [820, 1100], [390, 844], [390, 660], [360, 640]];

const check = async (browser, [width, height]) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: width < 500 });
  const errors = [], fail = (lang, text) => errors.push(`${width}x${height} ${lang}: ${text}`);
  page.on('pageerror', e => fail('-', e.message));
  page.on('response', r => { if (r.status() > 399) fail('-', `${r.status()} ${r.url()}`); });
  await page.goto(url);
  for (const lang of ['ar', 'en', 'ru']) {
    await page.click(`[data-lang=${lang}]`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `shots/${width}x${height}-${lang}.png`, fullPage: true });
    const { wide, empty } = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth - innerWidth,
      empty: [...document.querySelectorAll('[data-t]')].filter(e => !e.textContent || e.textContent.includes('undefined')).length,
    }));
    if (wide > 0) fail(lang, `страница шире экрана на ${wide}px`);
    if (empty) fail(lang, `пустых текстов: ${empty}`);
    for (const id of ['services', 'cases', 'approach', 'contact']) {
      if (width <= 860) await page.click('#menu');
      await page.click(`#nav a[href="#${id}"]`);
      await page.waitForFunction(id => document.querySelector('#nav [aria-current]')?.hash === `#${id}`, id, { timeout: 2000 }).catch(() => {});
      const { top, left, current } = await page.evaluate(id => ({
        top: Math.round(document.querySelector(`#${id} h2`).getBoundingClientRect().top),
        left: Math.round(document.documentElement.scrollHeight - innerHeight - scrollY),
        current: document.querySelector('#nav [aria-current]')?.hash,
      }), id);
      if (top < 72 || top > height) fail(lang, `${id}: заголовок не на экране, ${top}px`);
      if (current !== `#${id}`) fail(lang, `${id}: в меню выделен ${current}`);
      if (id === 'contact' && left > 1) fail(lang, `до низа страницы не хватает ${left}px`);
    }
    await page.click('#up');
    const back = await page.waitForFunction(() => scrollY === 0, null, { timeout: 2000 }).catch(() => null);
    if (!back) fail(lang, 'кнопка «наверх» не вернула к началу');
  }
  await page.close();
  return errors;
};

(async () => {
  const browser = await chromium.launch({ proxy });
  const errors = (await Promise.all(sizes.map(size => check(browser, size)))).flat();
  await browser.close();
  console.log(errors.length ? errors.join('\n') : `Всё в порядке: ${sizes.length} размеров, 3 языка`);
  process.exitCode = errors.length ? 1 : 0;
})();
