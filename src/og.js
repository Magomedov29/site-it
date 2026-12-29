// Картинки для карточки ссылки в WhatsApp и соцсетях: node src/og.js http://localhost:8123/ (нужен Playwright)
const { chromium } = require('playwright');
const url = process.argv[2];

(async () => {
  const browser = await chromium.launch();
  await Promise.all(Object.entries({ ar: '', en: 'en/', ru: 'ru/' }).map(async ([lang, dir]) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
    await page.goto(url + dir);
    await page.evaluate(() => {
      const symbols = document.querySelector('#logo').closest('svg'), mark = document.querySelector('.mark');
      const title = document.querySelector('h1'), sea = document.querySelector('.sea img'), rtl = document.dir === 'rtl';
      const card = document.createElement('div');
      card.style.cssText = 'position:relative;overflow:hidden;box-sizing:border-box;height:630px;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;align-items:start;background:var(--sea);color:#fff';
      mark.style.cssText = '--w:220px;position:relative';
      title.style.cssText = `position:relative;width:660px;font:700 60px/1.15 Kufam,Onest;letter-spacing:${rtl ? 0 : '-.03em'}`;
      sea.style.cssText = `position:absolute;width:660px;height:auto;top:-66px;${rtl ? 'left' : 'right'}:-90px`;
      card.append(sea, mark, title);
      document.body.replaceChildren(symbols, card);
    });
    await page.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('img').decode()]));
    await page.waitForTimeout(200);
    await page.screenshot({ path: `og/${lang}.png` });
  }));
  await browser.close();
})();
