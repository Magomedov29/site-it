{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;

  // ——— Меню на телефоне
  const head = $('header'), nav = $('#nav'), menu = $('#menu');
  const open = on => { head.classList.toggle('open', on); menu.ariaExpanded = String(on); };
  menu.addEventListener('click', () => open(!head.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { open(false); menu.focus(); } });

  // ——— Логотип на главной загружает её заново, с самого верха; на странице услуги это обычная ссылка на главную
  const logo = $('.logo');
  if (logo.hash) logo.addEventListener('click', e => { e.preventDefault(); location.replace(location.pathname); });

  // ——— Обновление страницы всегда начинается с верха. Метка раздела (#contact) после перехода
  // убирается из адреса: иначе Safari при обновлении снова прокручивает к этому разделу
  const clean = () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); };
  history.scrollRestoration = 'manual';
  if (performance.getEntriesByType('navigation')[0]?.type === 'reload') { clean(); scrollTo({ top: 0, behavior: 'instant' }); }
  addEventListener('hashchange', clean);
  addEventListener('load', () => setTimeout(clean));

  // ——— Прокрутка: белая шапка, текущий раздел в меню, кнопка «наверх»
  const langs = $$('[data-lang]');
  const links = [...nav.children].map(a => [a, $(a.hash)]).filter(([, part]) => part); // на странице услуги есть только контакт
  const up = $('#up'), contact = $('#contact');
  const update = () => {
    head.classList.toggle('solid', scrollY > 8);
    const end = scrollY > 8 && innerHeight + scrollY >= root.scrollHeight - 2;
    const now = end ? links.at(-1) : links.findLast(([, part]) => part.getBoundingClientRect().top < innerHeight * .4);
    for (const link of links) link[0].ariaCurrent = link === now ? 'true' : null;
    for (const a of langs) a.hash = now ? now[0].hash : ''; // другой язык откроется на том же разделе
    up.classList.toggle('on', scrollY > innerHeight * .6);
    up.classList.toggle('deep', contact.getBoundingClientRect().top < up.getBoundingClientRect().top + up.offsetHeight / 2);
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  up.addEventListener('click', () => scrollTo({ top: 0 })); // плавность задаёт scroll-behavior

  // ——— Появление: блоки всплывают, входя на экран, и растворяются, уходя с него в любую сторону
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const watch = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        target.classList.toggle('away', !isIntersecting);
        target.classList.toggle('over', !isIntersecting && boundingClientRect.top < innerHeight / 2);
      }
    }, { root: document, rootMargin: '-130px 0px -8%' });
    for (const e of $$('.hero h1, .lead > *, .block h2, .intro p, .rows > li > *, .field, figcaption, .cases > .btn, .term, .about p, .person, .contact > *')) {
      const place = [...e.parentElement.children].indexOf(e);
      e.style.setProperty('--wait', `${e.closest('.terms, .team') ? place % 3 * 90 : 0}ms`); // соседи идут друг за другом
      e.classList.add('reveal');
      watch.observe(e);
    }
  }

  // ——— Копирование почты: на две секунды значок становится галочкой; если нельзя скопировать, адрес выделяется
  const copy = $('#copy'), address = $('#email bdi'), label = copy.ariaLabel;
  let timer;
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(address.textContent); }
    catch { getSelection().selectAllChildren(address); return; }
    copy.classList.add('done'); copy.ariaLabel = copy.dataset.copied;
    clearTimeout(timer);
    timer = setTimeout(() => { copy.classList.remove('done'); copy.ariaLabel = label; }, 2000);
  });

  // ——— Живой градиент первого экрана: считается в маленьком размере и растягивается, поэтому размытый и лёгкий
  const canvas = $('#flow'), gl = canvas?.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (gl) {
    const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
      precision highp float;
      uniform vec2 size; uniform float time;
      float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
      }
      void main() {
        vec2 p = (gl_FragCoord.xy - size * .5) / sqrt(size.x * size.y) * 1.15 + vec2(47.7, 81.09);
        float t = 1.1 + .7 * sin(time * .07 - .9); // туда и обратно, поэтому рисунок всегда удачный
        vec2 bend = vec2(noise(p + vec2(t, -t * .6)), noise(p + vec2(5.2 - t * .7, 1.3 + t)));
        float f = noise(p * .8 + bend * 2.2 + t * .3) * .7 + noise(p * 1.5 - bend * 1.2) * .3;
        float g = .5 + .5 * sin(f * 6.6 + (p.x + p.y) * .9 - t * 1.5);
        vec3 bright = vec3(41, 219, 214) / 255., c = bright; // главный цвет, #29DBD6
        c = mix(c, vec3(.03, .69, .72), smoothstep(.10, .44, g)); // глубже
        c = mix(c, bright, smoothstep(.42, .60, g));
        c = mix(c, vec3(.71, .96, .94), smoothstep(.58, .78, g)); // светлее
        c = mix(c, vec3(.42, .89, .87), smoothstep(.76, .88, g));
        c = mix(c, bright, smoothstep(.86, 1., g));
        gl_FragColor = vec4(c, 1.);
      }`));
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const corner = gl.getAttribLocation(program, 'a');
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      const size = gl.getUniformLocation(program, 'size'), time = gl.getUniformLocation(program, 'time');
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let seen = false, last = -99, clock = 0;
      const draw = now => {
        if (now - last > 32) { // не чаще 30 кадров в секунду
          clock += Math.min(now - last, 60) / 1000;
          last = now;
          gl.uniform1f(time, clock);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        if (seen && !still) requestAnimationFrame(draw);
      };
      const fit = () => {
        canvas.width = Math.ceil(canvas.clientWidth / 5);
        canvas.height = Math.ceil(canvas.clientHeight / 5);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(size, canvas.width, canvas.height);
        last = -99;
        if (still || !seen) draw(performance.now());
      };
      new ResizeObserver(fit).observe(canvas);
      new IntersectionObserver(([{ isIntersecting }]) => { // вне экрана не считаем
        if (isIntersecting && !seen) requestAnimationFrame(draw);
        seen = isIntersecting;
      }).observe(canvas);
      canvas.addEventListener('webglcontextlost', () => canvas.remove());
    } else canvas.remove();
  } else canvas?.remove();

  update();
}
