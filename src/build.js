// Собирает три страницы, страницу ошибки, карту сайта и robots.txt: node src/build.js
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
const services = ['s1', 's8', 's2', 's3', 's4', 's5', 's6', 's7'];

const version = file => require('crypto').createHash('md5').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 8);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text); };
const alternates = [...Object.entries(dirs), ['x-default', dirs.en]];

// арабские тексты берутся из самой страницы
for (const [, key, text] of page.matchAll(/data-t="(\w+)"[^>]*>([^<]*)</g)) if (text) texts.ar[key] = text;

const head = (lang, up) => {
  const t = texts[lang], url = site + dirs[lang], image = `${site}og/${lang}.jpg`;
  const about = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': `${site}#company`, name: 'KIRO', alternateName: ['كيرو', 'KIRO - IT Solutions'], url: site, logo: `${site}kaf-180.png`,
        description: t.description, areaServed: 'Worldwide', email: page.match(/mailto:([^"]+)/)[1],
        contactPoint: Object.entries(phones).map(([l, phone]) => ({ '@type': 'ContactPoint', contactType: 'sales', telephone: `+${phone}`, availableLanguage: l })),
        hasOfferCatalog: {
          '@type': 'OfferCatalog', name: t.servicesH,
          itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t[s], description: t[`${s}p`] } })),
        },
      },
      { '@type': 'WebSite', '@id': `${site}#site`, url: site, name: 'KIRO IT Solutions', alternateName: ['KIRO', 'كيرو', 'itkiro.com'], inLanguage: Object.keys(dirs), publisher: { '@id': `${site}#company` } },
      { '@type': 'WebPage', '@id': url, url, name: t.title, description: t.description, inLanguage: lang, isPartOf: { '@id': `${site}#site` }, about: { '@id': `${site}#company` } },
    ],
  };
  return [
    ...live ? [] : ['<meta name="robots" content="noindex">'],
    `<title>${esc(t.title)}</title>`,
    `<meta name="description" content="${esc(t.description)}">`,
    `<link rel="canonical" href="${url}">`,
    ...alternates.map(([l, dir]) => `<link rel="alternate" hreflang="${l}" href="${site}${dir}">`),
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
    `<script type="application/ld+json">${JSON.stringify(about).replace(/</g, '\\u003c')}</script>`,
  ].join('\n');
};

for (const lang in dirs) {
  const t = texts[lang], up = dirs[lang] ? '../' : '';
  const get = key => { if (!t[key]) throw Error(`${lang}: нет текста ${key}`); return t[key]; };
  let html = page;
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
    .replace('<!--head-->', () => head(lang, up))
    .replace('href="#whatsapp"', () => `href="https://wa.me/${phones[lang]}?text=${encodeURIComponent(get('hello'))}"`)
    .replace(/<!-- .*? -->\n/gs, '')
    .replace(/ data-t(-label)?="\w+"/g, '')
    .replace(/<a data-lang="(\w+)"/g, (a, l) => `${a} href="${up + dirs[l] || './'}"${l === lang ? ' aria-current="page"' : ''}`)
    .replace(/"((css|js|team)\/[\w.]+)"/g, (_, file) => `"${file}?v=${version(file)}"`) // после правки телефон возьмёт новый файл, а не старый из памяти
    .replace(/(href|src)="(css|js|team|img|kaf|favicon)/g, `$1="${up}$2`);
  write(`${dirs[lang]}index.html`, html.replace('<head>', `<!-- Собрано из src/, править там: node src/build.js -->\n<head>`));
}

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.values(dirs).map(dir => `  <url>
    <loc>${site}${dir}</loc>
${alternates.map(([l, d]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${site}${d}"/>`).join('\n')}
  </url>`).join('\n')}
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
