# كيرو · kiro

Статический сайт без сборки и зависимостей: загрузите папку на любой хостинг или откройте `index.html`.

| Что поменять | Где |
| --- | --- |
| Логотип | `index.html`, `<symbol id="logo">`: шапка и подвал берут его оттуда |
| Почта (сейчас заглушка `hello@kiro.example`) | `index.html`, ссылка `#mail`: и `href`, и текст |
| Арабские тексты | `index.html` |
| Английские и русские тексты | `js/copy.js` |
| Цвета и размеры | `css/site.css`, блок `:root` |

Aqua Splash: `#85CED1`, тёмный: `#06292D`. Шрифты Kufam, Readex Pro и Onest лежат в `fonts/` под лицензией OFL.

## Демо

Адрес: https://kiro-tech-demo.netlify.app (проект Netlify `kiro-tech-demo`). Демо закрыто от поисковиков.

`demo/build.sh` собирает его в `dist/`: сайт, `demo/_headers` с noindex и `demo/extra.css` с отступом под плашку Netlify. Для боевого сайта папки `demo/` и `tools/` не нужны.

`node tools/check.js <адрес>` проверяет сайт на шести размерах экрана (нужен Playwright).
