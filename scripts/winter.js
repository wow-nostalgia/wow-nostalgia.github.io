// Зимовий режим (Зимовий Покров): снігопад і декор, якого не зробити самим
// CSS. Підвантажує scripts/background.js лише коли адмін увімкнув режим
// (html[data-season="winter"]); стилі - /winter.css.
//
// Снігопад - canvas під вмістом сторінки (z-index -1, над фоном body::before):
// сніг видно в проміжках і крізь напівпрозорі картки, але він ніколи не
// перекриває текст таблиць. Не показується, якщо гравець вимкнув його в
// профілі (html[data-snowfall="off"]) або в системі увімкнено "зменшити рух".
//
// Режим можуть вимкнути на льоту (адмінка / свіжа відповідь сервера) - тоді
// teardown() прибирає все, що тут додано в DOM.

(function winterMode() {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const isOn = () => root.dataset.season === 'winter';
  const snowAllowed = () => isOn() && root.dataset.snowfall !== 'off' && !reducedMotion.matches;

  // ---- Снігопад ----
  const MAX_FLAKES = 45;
  const PX_PER_FLAKE = 28; // на 390px мобільного - ~14 сніжинок
  let canvas = null;
  let ctx = null;
  let flakes = [];
  let frame = 0;
  let lastTs = 0;
  let width = 0;
  let height = 0;

  function makeFlake(randomY) {
    const r = 0.8 + Math.random() * 1.8;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -5,
      r,
      // Більші - ближчі: падають швидше й яскравіші.
      vy: 18 + r * 14 + Math.random() * 10, // px/с
      phase: Math.random() * Math.PI * 2,
      sway: 6 + Math.random() * 14,
      alpha: 0.35 + (r / 2.6) * 0.45
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.min(MAX_FLAKES, Math.round(width / PX_PER_FLAKE));
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  }

  function step(ts) {
    frame = requestAnimationFrame(step);
    // Обмеження ~30 кадрів/с - снігу більше не треба, а слабким телефонам легше.
    if (ts - lastTs < 32) return;
    const dt = Math.min((ts - lastTs) / 1000, 0.1);
    lastTs = ts;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#eef4ff';
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.phase += dt * 0.8;
      if (f.y > height + 5) Object.assign(f, makeFlake(false));
      const x = f.x + Math.sin(f.phase) * f.sway;
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function startSnow() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'winter-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    lastTs = performance.now();
    frame = requestAnimationFrame(step);
  }

  function stopSnow() {
    if (!canvas) return;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    canvas.remove();
    canvas = null;
    flakes = [];
  }

  // ---- Головна: привітання під заголовком ----
  const GREETING = 'Зі святом Зимового Покрову!';

  function decorateIndex() {
    if (!document.body.classList.contains('index-page')) return;
    if (!document.querySelector('.winter-greeting')) {
      const greeting = document.createElement('p');
      greeting.className = 'winter-greeting';
      greeting.textContent = GREETING;
      document.querySelector('.index-heading')?.after(greeting);
    }
  }

  function undecorateIndex() {
    document.querySelector('.winter-greeting')?.remove();
  }

  // ---- Розіграш: сніжинки над банером, коли визначився переможець ----
  // Подію шле scripts/raid-giveaway.js (showWinner).
  function burst(event) {
    if (!snowAllowed()) return;
    const host = event.target instanceof Element ? event.target.closest('.giveaway-banner') : null;
    if (!host) return;
    const layer = document.createElement('div');
    layer.className = 'winter-burst';
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 24; i += 1) {
      const flake = document.createElement('span');
      flake.style.left = `${5 + Math.random() * 90}%`;
      flake.style.animationDelay = `${Math.random() * 0.6}s`;
      flake.style.setProperty('--size', `${10 + Math.random() * 10}px`);
      flake.style.setProperty('--drift', `${(Math.random() - 0.5) * 60}px`);
      layer.appendChild(flake);
    }
    host.appendChild(layer);
    setTimeout(() => layer.remove(), 3200);
  }

  // ---- Увімкнення / вимкнення ----
  function sync() {
    if (isOn()) decorateIndex(); else undecorateIndex();
    if (snowAllowed()) startSnow(); else stopSnow();
  }

  function init() {
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-season', 'data-snowfall'] });
    reducedMotion.addEventListener('change', sync);
    document.addEventListener('giveaway:winner', burst);
    sync();
  }

  // Динамічно вставлений скрипт ігнорує defer і може виконатись ще до
  // розбору <body>.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
