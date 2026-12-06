// Фон сайту, обраний користувачем у профілі (Налаштування -> Фон сайту).
//
// Підключати СИНХРОННО в <head> кожної сторінки (без defer) і раніше за інші
// скрипти: інакше браузер устигає намалювати стандартний фон із style.css, і
// на кожному переході видно спалах чужої картинки.
//
// Джерело істини — колонка users.background у D1 (синхронізує auth-shared.js
// після /auth/me). localStorage тут лише кеш, щоб малювати фон одразу, не
// чекаючи відповіді Worker'а.

const BACKGROUND_STORAGE_KEY = 'background';
const BACKGROUND_NONE = 'none';
const BACKGROUNDS_BASE = '/images/backgrounds/';
const BACKGROUNDS_MANIFEST_URL = '/images/backgrounds/backgrounds.json';

function getStoredBackground() {
  try {
    return localStorage.getItem(BACKGROUND_STORAGE_KEY);
  } catch {
    // Приватний режим / заблоковані куки — просто лишаємо стандартний фон.
    return null;
  }
}

function storeBackground(value) {
  try {
    if (value) localStorage.setItem(BACKGROUND_STORAGE_KEY, value);
    else localStorage.removeItem(BACKGROUND_STORAGE_KEY);
  } catch { /* мовчки: без кешу фон просто підтягнеться з /auth/me */ }
}

// AVIF/WebP-копії генерує scripts/build-backgrounds.js в optimized/ під тим
// самим іменем без розширення; браузер бере перший формат, який підтримує,
// а оригінал лишається останнім варіантом. Той самий порядок - у style.css.
// encodeURIComponent обов'язковий: імена фонів бувають кирилицею з пробілами,
// і саме він гарантує, що в CSS url() потрапить лише percent-encoded ASCII.
function backgroundImageValue(fileName) {
  const base = encodeURIComponent(fileName.replace(/\.[^.]+$/, ''));
  const optimized = `${BACKGROUNDS_BASE}optimized/${base}`;
  return `image-set(url("${optimized}.avif") type("image/avif"), `
    + `url("${optimized}.webp") type("image/webp"), `
    + `url("${BACKGROUNDS_BASE}${encodeURIComponent(fileName)}"))`;
}

// value: null - стандартний фон, 'none' - без фону, інакше ім'я файлу.
function applyBackground(value) {
  const root = document.documentElement;

  if (value === BACKGROUND_NONE) {
    root.style.setProperty('--page-background', 'none');
  } else if (value) {
    root.style.setProperty('--page-background', backgroundImageValue(value));
  } else {
    root.style.removeProperty('--page-background');
  }
}

function setBackground(value) {
  storeBackground(value);
  applyBackground(value);
}

applyBackground(getStoredBackground());

// Тема сайту (профіль -> Налаштування -> Тема сайту). Атрибут
// data-theme на <html> перемикає блок токенів у style.css
// (:root[data-theme="atom"]); без атрибута - стандартна тема.
// Як і з фоном: джерело істини - колонка users.theme у D1 (синхронізує
// auth-shared.js після /auth/me), localStorage - лише кеш для першого рендеру.
// Список має збігатися з SITE_THEMES у worker/src/routes/auth.js.
const THEME_STORAGE_KEY = 'siteTheme';
const SITE_THEMES = ['default', 'atom'];

function getSiteTheme() {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return SITE_THEMES.includes(value) ? value : 'default';
  } catch {
    return 'default';
  }
}

function applySiteTheme(value) {
  if (value && value !== 'default') document.documentElement.dataset.theme = value;
  else delete document.documentElement.dataset.theme;
}

function setSiteTheme(value) {
  try {
    if (value && value !== 'default') localStorage.setItem(THEME_STORAGE_KEY, value);
    else localStorage.removeItem(THEME_STORAGE_KEY);
  } catch { /* без localStorage тема діє лише до перезавантаження */ }
  applySiteTheme(value);
}

applySiteTheme(getSiteTheme());

// Зимовий режим (Зимовий Покров) - глобальний, вмикає адмін (профіль ->
// Адмін-панель -> Сезонне оформлення; таблиця site_settings). Атрибут
// data-season="winter" на <html> вмикає стилі /winter.css; самі winter.css і
// scripts/winter.js підвантажуються лише коли режим увімкнено, тож поза
// сезоном сторінки не платять за них нічим.
// localStorage - кеш для першого рендеру; сервер (публічний GET
// /site/settings) перепитуємо не частіше ніж раз на SEASON_CHECK_MS.
const SEASON_STORAGE_KEY = 'winterMode';
const SEASON_CHECKED_KEY = 'winterModeCheckedAt';
const SEASON_CHECK_MS = 5 * 60 * 1000;
const WINTER_ASSETS_VERSION = 2;
const SITE_SETTINGS_URL = 'https://raid-manager-api.wow-nostalgia.workers.dev/api/v1/site/settings';
// Снігопад - особисте налаштування гравця (профіль -> Налаштування; колонка
// users.snowfall). '0' - вимкнено; без значення - увімкнено.
const SNOWFALL_STORAGE_KEY = 'snowfall';

function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writeStorage(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* без кешу просто перепитаємо сервер наступного разу */ }
}

let winterAssetsLoaded = false;
function loadWinterAssets() {
  if (winterAssetsLoaded) return;
  winterAssetsLoaded = true;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  // data-lazy-asset: цих тегів немає в HTML сторінки - checkSiteUpdate
  // (сторінка рейду) не має вважати їх "новою версією сайту".
  css.dataset.lazyAsset = '';
  css.href = `/winter.css?v=${WINTER_ASSETS_VERSION}`;
  document.head.appendChild(css);
  const js = document.createElement('script');
  js.src = `/scripts/winter.js?v=${WINTER_ASSETS_VERSION}`;
  js.defer = true;
  js.dataset.lazyAsset = '';
  document.head.appendChild(js);
}

function isWinterMode() {
  return document.documentElement.dataset.season === 'winter';
}

function applyWinterMode(on) {
  if (on) {
    document.documentElement.dataset.season = 'winter';
    loadWinterAssets();
  } else {
    delete document.documentElement.dataset.season;
  }
}

// Адмін-панель викликає після збереження - щоб зміна була видна одразу.
function setWinterMode(on) {
  writeStorage(SEASON_STORAGE_KEY, on ? '1' : null);
  writeStorage(SEASON_CHECKED_KEY, String(Date.now()));
  applyWinterMode(on);
}

function getSnowfall() {
  return readStorage(SNOWFALL_STORAGE_KEY) !== '0';
}

function applySnowfall(on) {
  if (on) delete document.documentElement.dataset.snowfall;
  else document.documentElement.dataset.snowfall = 'off';
}

function setSnowfall(on) {
  writeStorage(SNOWFALL_STORAGE_KEY, on ? null : '0');
  applySnowfall(on);
}

applySnowfall(getSnowfall());
applyWinterMode(readStorage(SEASON_STORAGE_KEY) === '1');

(function refreshWinterMode() {
  const checkedAt = Number(readStorage(SEASON_CHECKED_KEY)) || 0;
  if (Date.now() - checkedAt < SEASON_CHECK_MS) return;
  fetch(SITE_SETTINGS_URL)
    .then((res) => (res.ok ? res.json() : null))
    .then((settings) => {
      if (!settings) return;
      writeStorage(SEASON_CHECKED_KEY, String(Date.now()));
      const on = Boolean(settings.winterMode);
      if (on !== isWinterMode()) setWinterMode(on);
    })
    .catch(() => { /* офлайн / Worker недоступний - лишаємо кеш */ });
})();
