// Картинки для карточки ссылки в WhatsApp и соцсетях: node src/og.js http://localhost:8123/ (нужен Playwright)
const { chromium } = require('playwright');
const url = process.argv[2];

(async () => {
  const browser = await chromium.launch();
  await Promise.all(Object.entries({ ar: '', en: 'en/', ru: 'ru/' }).map(async ([lang, dir]) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
    await page.goto(url + dir);
    await page.evaluate(() => {
      const symbol = document.querySelector('#logo').closest('svg'), title = document.querySelector('h1'), tag = document.querySelector('.hero .tag');
      document.body.replaceChildren(symbol);
      const card = document.createElement('div');
      card.innerHTML = '<svg style="width:200px;height:100px;fill:#fff"><use href="#logo"/></svg>';
      card.style.cssText = 'box-sizing:border-box;height:630px;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;align-items:start;background:var(--bright)';
      title.style.cssText = 'font-size:52px;line-height:1.2;letter-spacing:-.03em;max-width:none';
      if (document.dir === 'rtl') title.style.letterSpacing = '0';
      tag.style.cssText = 'font-size:98px;font-weight:700;line-height:1;letter-spacing:-.02em;margin:44px 0 0;color:#06292d';
      const top = document.createElement('div');
      top.append(card.firstChild, tag);
      card.append(top, title);
      document.body.append(card);
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({ path: `og/${lang}.png` });
  }));
  await browser.close();
})();
