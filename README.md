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

Адрес: https://magomedov29.github.io/site-it/ (GitHub Pages, ветка `main`, корень). Обновляется само после каждого push. От поисковиков закрыто строкой `noindex` в `index.html`: перед запуском боевого сайта её нужно удалить.

Прежнее демо: https://kiro-tech-demo.netlify.app. `demo/build.sh` собирает его в `dist/`. Для боевого сайта папки `demo/` и `tools/` не нужны.

`node tools/check.js <адрес>` проверяет сайт на шести размерах экрана (нужен Playwright).
