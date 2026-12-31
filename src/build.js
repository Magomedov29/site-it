// Собирает главную и страницы услуг на трёх языках, страницу ошибки, карту сайта и robots.txt: node src/build.js
const fs = require('fs'), path = require('path');
const site = 'https://itkiro.com/';
const live = true; // false закроет сайт от поисковиков
const phones = { ar: '966560736729', en: '966560736729', ru: '79320112222' }; // номера WhatsApp по языкам: код страны и номер, только цифры

const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
const texts = {
  ar: {
    title: 'تصميم مواقع وتطبيقات وأتمتة الأعمال | كيرو KIRO',
    description: 'نصمّم المواقع والمتاجر الإلكترونية، ونطوّر تطبيقات الجوال، ونؤتمت أعمال الشركات حول العالم بمساعدين أذكياء يردّون على عملائك. حدّثنا عن مشروعك.',
    hello: 'السلام عليكم، أريد مناقشة مشروع.',
  },
  ...require('./texts.js'),
};
const dirs = { ar: '', en: 'en/', ru: 'ru/' };
const locales = { ar: 'ar_SA', en: 'en_US', ru: 'ru_RU' };
const fonts = {
  ar: ['kufam-arabic', 'readex-pro-arabic', 'onest-latin'],
  en: ['onest-latin'],
  ru: ['onest-cyrillic', 'onest-latin'],
};
const { labels, pages: servicePages } = require('./services.js');
const services = ['s1', 's8', 's2', 's3', 's4', 's5', 's6', 's7'];

const version = file => require('crypto').createHash('md5').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 8);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text); };
const alternates = slug => [...Object.entries(dirs), ['x-default', dirs.en]].map(([l, dir]) => [l, `${site}${dir}${slug}`]);
const slugs = ['', ...Object.keys(servicePages).map(name => `${name}/`)]; // главная и страницы услуг
const serviceUrl = (lang, s) => { const found = Object.entries(servicePages).find(([, p]) => p.s === s); return found && `${site}${dirs[lang]}${found[0]}/`; };

// арабские тексты берутся из самой страницы
for (const [, key, text] of page.matchAll(/data-t="(\w+)"[^>]*>([^<]*)</g)) if (text) texts.ar[key] = text;

// разметка schema.org: компания и сайт на каждой странице, дальше сама страница
const graph = (lang, slug) => {
  const t = texts[lang], url = `${site}${dirs[lang]}${slug}`, company = { '@id': `${site}#company` };
  const service = servicePages[slug.slice(0, -1)], own = service ? service[lang] : t;
  const about = [
    {
      '@type': 'Organization', ...company, name: 'KIRO', alternateName: ['كيرو', 'KIRO - IT Solutions'], url: site, logo: `${site}kaf-180.png`,
      description: t.description, areaServed: 'Worldwide', email: page.match(/mailto:([^"]+)/)[1],
      contactPoint: Object.entries(phones).map(([l, phone]) => ({ '@type': 'ContactPoint', contactType: 'sales', telephone: `+${phone}`, availableLanguage: l })),
      ...!service && { hasOfferCatalog: {
        '@type': 'OfferCatalog', name: t.servicesH,
        itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t[s], description: t[`${s}p`], url: serviceUrl(lang, s) } })),
      } },
    },
    { '@type': 'WebSite', '@id': `${site}#site`, url: site, name: 'KIRO IT Solutions', alternateName: ['KIRO', 'كيرو', 'itkiro.com'], inLanguage: Object.keys(dirs), publisher: company },
    { '@type': 'WebPage', '@id': url, url, name: own.title, description: own.description, inLanguage: lang, isPartOf: { '@id': `${site}#site` }, about: company },
  ];
  if (service) about.push(
    { '@type': 'Service', name: own.h1, description: own.description, url, provider: company, areaServed: 'Worldwide' },
    { '@type': 'BreadcrumbList', itemListElement: [['KIRO', `${site}${dirs[lang]}`], [own.h1, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@type': 'FAQPage', mainEntity: own.faq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) },
  );
  return { '@context': 'https://schema.org', '@graph': about };
};

const head = (lang, up, slug) => {
  const t = servicePages[slug.slice(0, -1)]?.[lang] ?? texts[lang], url = `${site}${dirs[lang]}${slug}`, image = `${site}og/${lang}.jpg`;
  return [
    ...live ? [] : ['<meta name="robots" content="noindex">'],
    `<title>${esc(t.title)}</title>`,
    `<meta name="description" content="${esc(t.description)}">`,
    `<link rel="canonical" href="${url}">`,
    ...alternates(slug).map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}">`),
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="KIRO - IT Solutions">',
    `<meta property="og:locale" content="${locales[lang]}">`,
    `<meta property="og:title" content="${esc(t.title)}">`,
    `<meta property="og:description" content="${esc(t.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    ...fonts[lang].map(f => `<link rel="preload" href="${up}fonts/${f}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>`),
    `<script type="application/ld+json">${JSON.stringify(graph(lang, slug)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n');
};

const arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12h15M13 5.5 19.5 12 13 18.5"/></svg>';

// страница услуги: шапка, контакт и подвал те же, что на главной, середина своя
const servicePage = (lang, name) => {
  const { h1, lead, work, faq } = servicePages[name][lang], t = texts[lang], l = labels[lang];
  const others = Object.entries(servicePages).filter(([other]) => other !== name);
  const middle = `  <section class="top" aria-labelledby="top-h">
    <a class="back" href="../#services">${arrow}${esc(l.back)}</a>
    <h1 id="top-h">${esc(h1)}</h1>
    <p>${esc(lead)}</p>
    <a class="btn" href="#contact">${esc(t.cta)}</a>
  </section>

  <section class="block" aria-labelledby="work-h">
    <h2 id="work-h">${esc(l.workH)}</h2>
    <div class="terms">
${work.map(([title, text]) => `      <div class="term"><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join('\n')}
    </div>
  </section>

  <section class="block" id="faq" aria-labelledby="faq-h">
    <h2 id="faq-h">${esc(l.faqH)}</h2>
    <ul class="rows">
${faq.map(([question, answer]) => `      <li><details>
        <summary><h3>${esc(question)}</h3><i></i></summary>
        <p>${esc(answer)}</p>
      </details></li>`).join('\n')}
    </ul>
  </section>

  <section class="block" aria-labelledby="other-h">
    <h2 id="other-h">${esc(l.otherH)}</h2>
    <ul class="rows">
${others.map(([other, { s }]) => `      <li><a class="go" href="../${other}/"><h3>${esc(t[s])}</h3>${arrow}</a></li>`).join('\n')}
    </ul>
  </section>

`;
  return page
    .replace(/  <section class="hero".*?(?=  <section class="contact")/s, () => middle)
    .replace(/href="#(services|cases|approach|team)"/g, 'href="../#$1"')
    .replace('class="logo" href="#top"', 'class="logo" href="../"');
};

for (const lang in dirs) for (const slug of slugs) {
  const t = texts[lang], file = `${dirs[lang]}${slug}`, up = '../'.repeat(file.split('/').length - 1);
  const get = key => { if (!t[key]) throw Error(`${lang}: нет текста ${key}`); return t[key]; };
  let html = slug ? servicePage(lang, slug.slice(0, -1)) : page;
  if (lang !== 'ar') {
    html = html
      .replace('<html lang="ar" dir="rtl">', `<html lang="${lang}" dir="ltr">`)
      .replace(/(<ul data-t="(\w+)">).*?<\/ul>/g, (_, open, key) => `${open}${get(key).map(v => `<li>${esc(v)}</li>`).join('')}</ul>`)
      .replace(/(data-t="(\w+)"[^>]*>)[^<]+</g, (_, open, key) => `${open}${esc(get(key))}<`)
      .replace(/data-t-label="(\w+)" aria-label="[^"]*"/g, (_, key) => `aria-label="${esc(get(key))}"`)
      .replace(/data-copied="[^"]*"/, () => `data-copied="${esc(get('copied'))}"`)
      .replace(/<symbol id="(logo|tag)" .*?<\/symbol>/gs, '').replace(/id="(logo|tag)-latin"/g, 'id="$1"');
  } else html = html.replace(/<symbol id="(logo|tag)-latin" .*?<\/symbol>/gs, '');
  html = html
    .replace('<!--head-->', () => head(lang, up, slug))
    .replace('href="#whatsapp"', () => `href="https://wa.me/${phones[lang]}?text=${encodeURIComponent(get('hello'))}"`)
    .replace(/<!-- .*? -->\n/gs, '')
    .replace(/data-service="(\w+)"([^>]*)>([^<]*)/g, (_, s, rest, text) => `aria-label="${text}: ${esc(get(s))}"${rest}>${text}`)
    .replace(/ data-t(-label)?="\w+"/g, '')
    .replace(/<a data-lang="(\w+)"/g, (a, l) => `${a} href="${up + dirs[l] + slug || './'}"${l === lang ? ' aria-current="page"' : ''}`)
    .replace(/"((css|js|team)\/[\w.]+)"/g, (_, file) => `"${file}?v=${version(file)}"`) // после правки телефон возьмёт новый файл, а не старый из памяти
    .replace(/(href|src)="(css|js|team|img|kaf|favicon)/g, `$1="${up}$2`);
  write(`${file}index.html`, html.replace('<head>', `<!-- Собрано из src/, править там: node src/build.js -->\n<head>`));
}

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${slugs.flatMap(slug => Object.values(dirs).map(dir => `  <url>
    <loc>${site}${dir}${slug}</loc>
${alternates(slug).map(([l, href]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${href}"/>`).join('\n')}
  </url>`)).join('\n')}
</urlset>
`);
// страница ошибки: язык посетителя неизвестен, поэтому сразу три ссылки на главную
write('404.html', `<!DOCTYPE html>
<html lang="en">
<head>
<!-- Собрано из src/build.js -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>404 | KIRO</title>
<link rel="icon" href="/favicon.ico?v=3" sizes="48x48">
<link rel="stylesheet" href="/css/fonts.css?v=${version('css/fonts.css')}">
<link rel="stylesheet" href="/css/site.css?v=${version('css/site.css')}">
</head>
<body>
<main class="lost">
  <h1>404</h1>
  <a class="btn" href="/" lang="ar" dir="rtl">الصفحة غير موجودة. إلى الرئيسية</a>
  <a class="btn" href="/en/">Page not found. Go to the home page</a>
  <a class="btn" href="/ru/" lang="ru">Страница не найдена. На главную</a>
</main>
</body>
</html>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
