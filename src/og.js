// Картинки для карточки ссылки в WhatsApp и соцсетях: node src/og.js http://localhost:8123/ (нужен Playwright)
const path = require('path');
const { chromium } = require('playwright');
const url = process.argv[2];

(async () => {
  const browser = await chromium.launch();
  await Promise.all(Object.entries({ ar: '', en: 'en/', ru: 'ru/' }).map(async ([lang, dir]) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
    await page.goto(url + dir);
    await page.evaluate(() => {
      const symbols = document.querySelector('#logo').closest('svg'), mark = document.querySelector('.mark');
      const title = document.querySelector('h1'), flow = document.querySelector('.flow'), rtl = document.dir === 'rtl';
      const card = document.createElement('div');
      card.style.cssText = 'position:relative;overflow:hidden;box-sizing:border-box;height:630px;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;align-items:start;background:var(--bright);isolation:isolate;color:var(--ink)';
      mark.style.cssText = '--w:220px;position:relative';
      title.style.cssText = `position:relative;width:820px;font:700 72px/1.15 Kufam,Onest;letter-spacing:${rtl ? 0 : '-.03em'}`;
      flow.replaceChildren();
      card.append(flow, mark, title);
      document.body.replaceChildren(symbols, card);
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(__dirname, `../og/${lang}.jpg`), quality: 88 });
  }));
  await browser.close();
})();
