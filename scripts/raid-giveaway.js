// Розіграш призів у рейді (сторінка рейду). Логіка й випадковість - на
// воркері (worker/src/giveaways.js): тут лише показ стану, кнопка "Крутити
// барабани" (слот-автомат), рулетка (показує вже визначеного сервером переможця) і форма
// старту для офіцерів у вкладці "Налаштування".
//
// Оновлення: snapshot сторінки (раз на 20 с) приносить id, статус і час зміни
// результатів останнього розіграшу; поки розіграш триває - окреме часте
// оновлення /giveaway. Завершений рейд snapshot не опитує - стан перечитується,
// коли гравець повертається у вкладку.
//
// Залежить від: raid-manager-shared.js (apiCall), auth-shared.js
// (getSessionToken), ui-shared.js (openModal, closeModal, onModalCancel,
// setModalBusy, showMessageModal).

const GIVEAWAY_POLL_MS = 2500;
const GIVEAWAY_SPIN_MS = 5000;
// Рулетку показуємо лише для щойно зіграних раундів - хто відкрив сторінку
// пізніше, бачить одразу результат.
const GIVEAWAY_SPIN_RECENT_MS = 20000;
const GIVEAWAY_ICON_BASE = 'https://wow.zamimg.com/images/wow/icons';
// Межі поля "кількість": пачка предметів / сума золота (як MAX_GOLD воркера).
const GIVEAWAY_MAX_COUNT = 100;
const GIVEAWAY_MAX_GOLD = 10000;
const GIVEAWAY_DEFAULT_GOLD = 100;
// Категорія каталогу лише для фронту: золото не входить у каталог воркера.
const GIVEAWAY_GOLD_CATEGORY = 'gold';
// Ліміт виграшів на гравця за рейд, з усіх розіграшів (як GIVEAWAY_MAX_WINS воркера).
const GIVEAWAY_MAX_WINS = 3;
// rule - не умова участі з ✓/✗, а правило розіграшу, яке офіцер може зняти.
const GIVEAWAY_CRITERIA = [
  { key: 'signup', label: 'Записаний у рейд до його початку' },
  { key: 'gearScore', label: 'GS указано в усіх персонажів' },
  { key: 'softs', label: 'Має софти в цьому рейді' },
  { key: 'noPenalties', label: 'Немає штрафів у цьому рейді' },
  { key: 'guildMember', label: 'Учасник гільдії або легіонер з 10+ рейдами за пів року' },
  { key: 'winLimit', label: `Не більше ${GIVEAWAY_MAX_WINS} призів на гравця за рейд`, rule: true }
];
// Умови, що мають сенс лише в рейді з софтами (ЦЛК/РС): у спрощеному рейді
// й події їх немає ні в налаштуваннях, ні в анонсі.
const GIVEAWAY_SOFT_CRITERIA = new Set(['softs', 'noPenalties']);
// Нова умова - опція: без збереженого вибору офіцера вимкнена.
const GIVEAWAY_CRITERIA_OFF_BY_DEFAULT = new Set(['guildMember']);
const GIVEAWAY_EVENT_DEFAULT_CRITERIA = new Set(['signup', 'guildMember', 'winLimit']);
const GIVEAWAY_GIFT_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M2 2.75A2.75 2.75 0 0 1 4.75 0c.983 0 1.873.42 2.57 1.232.268.318.497.668.68 1.042.183-.375.411-.725.68-1.044C9.376.42 10.266 0 11.25 0a2.75 2.75 0 0 1 2.45 4h.55c.966 0 1.75.784 1.75 1.75v2c0 .698-.409 1.301-1 1.582v4.918A1.75 1.75 0 0 1 13.25 16H2.75A1.75 1.75 0 0 1 1 14.25V9.332C.409 9.05 0 8.448 0 7.75v-2C0 4.784.784 4 1.75 4h.55c-.192-.375-.3-.8-.3-1.25ZM7.25 9.5H2.5v4.75c0 .138.112.25.25.25h4.5Zm1.5 0v5h4.5a.25.25 0 0 0 .25-.25V9.5Zm0-4V8h5.5a.25.25 0 0 0 .25-.25v-2a.25.25 0 0 0-.25-.25Zm-7 0a.25.25 0 0 0-.25.25v2c0 .138.112.25.25.25h5.5V5.5h-5.5Zm3-4a1.25 1.25 0 0 0 0 2.5h2.309c-.233-.818-.542-1.401-.878-1.793-.43-.502-.915-.707-1.431-.707ZM8.941 4h2.309a1.25 1.25 0 0 0 0-2.5c-.516 0-1 .205-1.43.707-.337.392-.646.975-.879 1.793Z"/></svg>';
// Закрити завершений розіграш - хрестик (Octicons x-16).
const GIVEAWAY_CLOSE_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"/></svg>';
// Згорнути банер - риска, як 'Згорнути' у вікнах (Octicons dash-16).
const GIVEAWAY_MINIMIZE_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M2 7.75A.75.75 0 0 1 2.75 7h10a.75.75 0 0 1 0 1.5h-10A.75.75 0 0 1 2 7.75Z"/></svg>';
// Крутити барабани - дві кругові стрілки (Octicons sync-16).
const GIVEAWAY_SPIN_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M1.705 8.005a.75.75 0 0 1 .834.656 5.5 5.5 0 0 0 9.592 2.97l-1.204-1.204a.25.25 0 0 1 .177-.427h3.646a.25.25 0 0 1 .25.25v3.646a.25.25 0 0 1-.427.177l-1.38-1.38A7.002 7.002 0 0 1 1.05 8.84a.75.75 0 0 1 .656-.834ZM8 2.5a5.487 5.487 0 0 0-4.131 1.869l1.204 1.204A.25.25 0 0 1 4.896 6H1.25A.25.25 0 0 1 1 5.75V2.104a.25.25 0 0 1 .427-.177l1.38 1.38A7.002 7.002 0 0 1 14.95 7.16a.75.75 0 0 1-1.49.178A5.5 5.5 0 0 0 8 2.5Z"/></svg>';
const GIVEAWAY_QUALITY_VARS = ['poor', 'common', 'uncommon', 'rare', 'epic', 'legendary'];

function giveawayReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function giveawayIconUrl(icon, size = 'medium') {
  return `${GIVEAWAY_ICON_BASE}/${size}/${icon}.jpg`;
}

// gold == null - золото без суми (каталог і рядок обраного призу, де
// сума - у полі кількості).
function giveawayGoldText(gold) {
  if (gold == null) return 'Золото';
  return `${Number(gold).toLocaleString('uk-UA')} золота`;
}

// { icon, name, color } для призу з відповіді воркера.
function giveawayPrizeLook(prize) {
  if (prize.type === 'hidden') return { icon: 'inv_misc_questionmark', name: 'Прихований приз', color: '' };
  if (prize.type === 'gold') return { icon: 'inv_misc_coin_01', name: giveawayGoldText(prize.gold), color: 'var(--wow-money-gold)' };
  const q = GIVEAWAY_QUALITY_VARS[prize.quality] || 'common';
  return { icon: prize.icon, name: prize.name, color: `var(--wow-quality-${q})` };
}

function giveawayPrizeNode(prize, size = 'small') {
  const look = giveawayPrizeLook(prize);
  const wrap = document.createElement('span');
  wrap.className = 'giveaway-prize';
  // Підказка Wowhead при наведенні - спільний обробник сторінки рейду
  // ([data-item-id] + data/item-icons.json). Прихований приз - без неї.
  if (prize.type === 'item' && prize.itemId) wrap.dataset.itemId = String(prize.itemId);
  // Предмет, доданий офіцерами з сайту, - опис приходить від воркера.
  if (prize.tooltip && typeof itemIconData === 'object' && itemIconData && !itemIconData[prize.itemId]) {
    itemIconData[prize.itemId] = { icon: prize.icon, quality: prize.quality, tooltip: prize.tooltip };
  }
  const img = document.createElement('img');
  img.src = giveawayIconUrl(look.icon, size);
  img.alt = '';
  img.className = `giveaway-prize-icon giveaway-prize-icon--${size}`;
  const name = document.createElement('span');
  name.className = 'giveaway-prize-name';
  name.textContent = look.name;
  if (look.color) name.style.color = look.color;
  wrap.append(img, name);
  // Пачка (напр. 5 Fish Feast) - один приз одному переможцю.
  if (prize.type !== 'hidden' && prize.quantity > 1) {
    const qty = document.createElement('span');
    qty.className = 'giveaway-prize-qty';
    qty.textContent = `×${prize.quantity}`;
    wrap.appendChild(qty);
  }
  // Офіцер бачить прихований приз - з позначкою, що гравцям його не видно.
  if (prize.hidden && prize.type !== 'hidden') {
    const tag = document.createElement('span');
    tag.className = 'raid-chip giveaway-hidden-chip';
    tag.textContent = 'наосліп';
    wrap.appendChild(tag);
  }
  return wrap;
}

// Підтвердження у стилі сайту (без нативного confirm()).
let giveawayConfirmEl = null;
function giveawayConfirm(text, confirmLabel) {
  if (!giveawayConfirmEl) {
    giveawayConfirmEl = document.createElement('dialog');
    giveawayConfirmEl.className = 'raid-modal';
    giveawayConfirmEl.setAttribute('aria-labelledby', 'giveawayConfirmTitle');
    giveawayConfirmEl.innerHTML = `
      <div class="raid-modal-backdrop"></div>
      <div class="raid-modal-box">
        <h3 class="raid-modal-title" id="giveawayConfirmTitle">Розіграш</h3>
        <p class="giveaway-confirm-text"></p>
        <div class="raid-modal-actions">
          <button type="button" class="compare-btn compare-btn--danger giveaway-confirm-ok"></button>
          <button type="button" class="link-button-std giveaway-confirm-cancel">Скасувати</button>
        </div>
      </div>`;
    document.body.appendChild(giveawayConfirmEl);
  }
  const dlg = giveawayConfirmEl;
  dlg.querySelector('.giveaway-confirm-text').textContent = text;
  dlg.querySelector('.giveaway-confirm-ok').textContent = confirmLabel;
  return new Promise((resolve) => {
    const done = (value) => {
      dlg.querySelector('.giveaway-confirm-ok').onclick = null;
      dlg.querySelector('.giveaway-confirm-cancel').onclick = null;
      dlg.querySelector('.raid-modal-backdrop').onclick = null;
      closeModal(dlg);
      resolve(value);
    };
    dlg.querySelector('.giveaway-confirm-ok').onclick = () => done(true);
    dlg.querySelector('.giveaway-confirm-cancel').onclick = () => done(false);
    dlg.querySelector('.raid-modal-backdrop').onclick = () => done(false);
    dlg.oncancel = (e) => { e.preventDefault(); done(false); };
    openModal(dlg);
  });
}

// Нічия на першому місці: воркер сам перекидає між тими, хто зрівнявся
// (tie_roll). tie - [{ name, tieRoll }]; повертає " - нічия з X, перекидання
// 54 : 31" (число переможця першим) або '' без нічиї.
function giveawayTieNote(tie, winnerName) {
  if (!tie || tie.length < 2) return '';
  const sorted = [...tie].sort((a, b) => (a.name === winnerName ? -1 : b.name === winnerName ? 1 : b.tieRoll - a.tieRoll));
  const others = sorted.slice(1).map((t) => t.name).join(', ');
  return ` - нічия з ${others}, перекидання ${sorted.map((t) => t.tieRoll).join(' : ')}`;
}

// Учасники нічиї раунду зі стану /giveaway (у кидках є tieRoll) - лише з тим
// самим першим ролом, що й у переможця (приз міг перейти далі по черзі).
function roundTie(round) {
  return (round.rolls || []).filter((x) => x.tieRoll != null && x.roll === round.winner?.roll)
    .map((x) => ({ name: x.name, tieRoll: x.tieRoll }));
}

// "відмова: Boro (97)" - хто відмовився від призу; null - ніхто.
function giveawayDeclinedNode(declined) {
  if (!declined?.length) return null;
  const node = document.createElement('span');
  node.className = 'giveaway-result-declined';
  node.textContent = `відмова: ${declined.map((d) => `${d.name} (${d.roll})`).join(', ')}`;
  return node;
}

// Рядок переможця раунду: "Boro (97)" + пояснення нічиї.
function giveawayWinnerText(winner, tie) {
  return `${winner.name} (${winner.roll})${giveawayTieNote(tie, winner.name)}`;
}

// Зимовий режим (html[data-season], scripts/background.js) - святкова назва.
function giveawayTitleWord() {
  return document.documentElement.dataset.season === 'winter' ? 'Розіграш Зимового Покрову' : 'Розіграш';
}

// ---------- слот-автомат (власний кидок і рулетка переможця) ----------
// Барабани лише показують результат, який уже визначив сервер: крутяться з
// моменту кліку, а зупиняються на комірці, що відповідає відповіді воркера.

// Джекпот (кидок 100) - три монети золота.
const GIVEAWAY_SLOT_JACKPOT_ICON = 'inv_misc_coin_01';
// Типові призи, щоб стрічка не повторювалась, коли призів у розіграші мало
// (іконки з каталогу воркера, worker/src/giveaway-prizes.js).
const GIVEAWAY_SLOT_FILLER_ICONS = ['inv_misc_herb_flamecap', 'inv_alchemy_endlessflask_04', 'inv_misc_fish_52',
  'inv_jewelcrafting_gem_37', 'inv_jewelcrafting_gem_42', 'inv_misc_enggizmos_32'];
const GIVEAWAY_SLOT_SYMBOLS = 7;
const GIVEAWAY_SLOT_MAX_SPEED = 0.022; // комірок за мс
const GIVEAWAY_SLOT_PAD = 2; // копії комірок на краях стрічки - прокрутка по колу без шва

function giveawayDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Розмиття лише по вертикалі (як від руху) - SVG-фільтр, один на сторінку.
function giveawayEnsureSlotBlur() {
  if (document.getElementById('giveawaySlotBlur')) return;
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true">'
    + '<filter id="giveawaySlotBlur" x="0" y="-20%" width="100%" height="140%"><feGaussianBlur stdDeviation="0 5"/></filter></svg>');
}

function giveawaySlotIconCell(icon) {
  return () => {
    const img = document.createElement('img');
    img.src = giveawayIconUrl(icon, 'large');
    img.alt = '';
    img.className = 'giveaway-slot-icon';
    return img;
  };
}

function giveawaySlotTextCell(text) {
  return () => {
    const span = document.createElement('span');
    span.className = 'giveaway-slot-name';
    span.textContent = text;
    return span;
  };
}

// Комбінація на барабанах за числом кидка: 100 - три джекпоти, 90-99 - три
// однакові, 70-89 - два однакові, решта - усі різні. seed - щоб той самий
// кидок після перемальовування показував ту саму комбінацію.
function giveawaySlotCombo(value, count, jackpot, seed) {
  let s = (seed >>> 0) || 1;
  const rnd = (k) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) % k; };
  const all = [...Array(count).keys()];
  const others = all.filter((i) => i !== jackpot);
  const pick = (from) => from[rnd(from.length)];
  if (value >= 100) return { stops: [jackpot, jackpot, jackpot], match: [0, 1, 2], tier: 'jackpot' };
  if (value >= 90) {
    const a = pick(others);
    return { stops: [a, a, a], match: [0, 1, 2], tier: 'triple' };
  }
  if (value >= 70) {
    const a = pick(others);
    const b = pick(all.filter((i) => i !== a));
    const odd = rnd(3);
    const stops = [a, a, a];
    stops[odd] = b;
    return { stops, match: [0, 1, 2].filter((i) => i !== odd), tier: 'pair' };
  }
  const a = pick(all);
  const b = pick(all.filter((i) => i !== a));
  const c = pick(all.filter((i) => i !== a && i !== b));
  return { stops: [a, b, c], match: [], tier: 'none' };
}

// reels: [{ cells: [() => Node], wide? }]; lever: 'button' | 'static' | null.
// Повертає { el, lever, spin(), stop(i, idx, ms), set(i, idx), mark(list, tier), show(value) }.
function createGiveawaySlot({ reels: reelDefs, lever = null, festive = false }) {
  giveawayEnsureSlotBlur();
  const el = document.createElement('div');
  el.className = `giveaway-slot${festive ? ' giveaway-slot--festive' : ''}${lever ? ' giveaway-slot--lever' : ''}`;
  const windowEl = document.createElement('div');
  windowEl.className = 'giveaway-slot-window';
  const reels = reelDefs.map((def) => {
    const n = def.cells.length;
    const reelEl = document.createElement('div');
    reelEl.className = `giveaway-slot-reel${def.wide ? ' giveaway-slot-reel--wide' : ''}`;
    const track = document.createElement('div');
    track.className = 'giveaway-slot-track';
    const strip = document.createElement('div');
    strip.className = 'giveaway-slot-strip';
    for (let i = -GIVEAWAY_SLOT_PAD; i < n + GIVEAWAY_SLOT_PAD; i++) {
      const cell = document.createElement('div');
      cell.className = 'giveaway-slot-cell';
      cell.appendChild(def.cells[((i % n) + n) % n]());
      strip.appendChild(cell);
    }
    track.appendChild(strip);
    reelEl.appendChild(track);
    windowEl.appendChild(reelEl);
    return { el: reelEl, track, strip, n, pos: 0, speed: 0, mode: 'idle', last: 0, done: null };
  });
  const payline = document.createElement('div');
  payline.className = 'giveaway-slot-payline';
  windowEl.appendChild(payline);
  const display = document.createElement('div');
  display.className = 'giveaway-slot-display';
  display.textContent = '--';
  el.append(windowEl, display);

  let leverEl = null;
  if (lever) {
    leverEl = document.createElement(lever === 'button' ? 'button' : 'div');
    leverEl.className = 'giveaway-slot-lever';
    if (lever === 'button') {
      leverEl.type = 'button';
      leverEl.setAttribute('aria-label', 'Крутити барабани');
    } else {
      leverEl.setAttribute('aria-hidden', 'true');
    }
    leverEl.innerHTML = '<span class="giveaway-slot-lever-stick"></span><span class="giveaway-slot-lever-knob"></span>';
    el.appendChild(leverEl);
  }

  // Комірка idx - по центру вікна (на лінії виграшу).
  function paint(r) {
    const cell = r.strip.firstElementChild;
    const cellH = cell ? cell.offsetHeight : 0;
    if (!cellH) return;
    const p = ((r.pos % r.n) + r.n) % r.n;
    const y = -(p + GIVEAWAY_SLOT_PAD) * cellH + (r.el.clientHeight - cellH) / 2;
    r.strip.style.transform = `translateY(${y}px)`;
    r.el.classList.toggle('is-fast', r.speed > 0.009);
  }

  let raf = null;
  function frame(now) {
    let active = false;
    reels.forEach((r) => {
      const dt = Math.min(64, now - (r.last || now));
      r.last = now;
      if (r.mode === 'spin') {
        r.speed = Math.min(GIVEAWAY_SLOT_MAX_SPEED, r.speed + GIVEAWAY_SLOT_MAX_SPEED * dt / 350);
        r.pos += r.speed * dt;
        active = true;
      } else if (r.mode === 'stop') {
        const t = Math.min(1, (now - r.t0) / r.D);
        // easeOutCubic: швидкість на старті гальмування = швидкості обертання.
        r.pos = r.p0 + (r.pf - r.p0) * (1 - (1 - t) ** 3);
        r.speed = 3 * (1 - t) ** 2 * (r.pf - r.p0) / r.D;
        if (t >= 1) land(r);
        else active = true;
      }
      paint(r);
    });
    raf = active ? requestAnimationFrame(frame) : null;
  }
  function loop() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function land(r) {
    r.mode = 'idle';
    r.speed = 0;
    r.pos = r.pf;
    r.track.classList.remove('is-landed');
    void r.track.offsetWidth;
    r.track.classList.add('is-landed');
    const done = r.done;
    r.done = null;
    done?.();
  }

  function centerCell(r) {
    const idx = ((Math.round(r.pos) % r.n) + r.n) % r.n;
    return r.strip.children[idx + GIVEAWAY_SLOT_PAD];
  }

  return {
    el,
    lever: leverEl,
    pull() {
      if (!leverEl) return;
      leverEl.classList.remove('is-pulled');
      void leverEl.offsetWidth;
      leverEl.classList.add('is-pulled');
    },
    spin() {
      const now = performance.now();
      el.classList.remove('is-jackpot');
      reels.forEach((r) => {
        r.mode = 'spin';
        r.last = now;
        centerCell(r)?.classList.remove('is-match');
      });
      display.textContent = '--';
      loop();
    },
    // Гальмування до комірки idx за ~ms (точний час підганяється під
    // поточну швидкість, щоб барабан не смикнувся).
    stop(i, idx, ms = 900) {
      const r = reels[i];
      if (r.mode !== 'spin') {
        this.set(i, idx);
        return Promise.resolve();
      }
      const v = Math.max(r.speed, GIVEAWAY_SLOT_MAX_SPEED / 2);
      const want = r.pos + v * ms / 3;
      r.p0 = r.pos;
      r.pf = idx + r.n * Math.ceil((want - idx) / r.n);
      r.D = 3 * (r.pf - r.p0) / v;
      r.t0 = performance.now();
      r.mode = 'stop';
      loop();
      return new Promise((resolve) => { r.done = resolve; });
    },
    set(i, idx) {
      const r = reels[i];
      r.mode = 'idle';
      r.speed = 0;
      r.pos = idx;
      r.pf = idx;
      paint(r);
      // До вставки в DOM висоти ще немає - домалюємо в наступному кадрі.
      requestAnimationFrame(() => paint(r));
      const done = r.done;
      r.done = null;
      done?.();
    },
    mark(list, tier) {
      list.forEach((i) => centerCell(reels[i])?.classList.add('is-match'));
      el.classList.toggle('is-jackpot', tier === 'jackpot');
    },
    // Число на табло; animate - коротке "набігання" цифр.
    show(value, animate) {
      if (!animate) {
        display.textContent = String(value);
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / 450);
          display.textContent = String(Math.max(1, Math.round(value * t)));
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });
    }
  };
}

// Картка "Переможці" на вкладці "Лудоманія": усі зіграні раунди всіх розіграшів
// рейду (GET /giveaway/winners). Бачать усі гравці, і після завершення рейду.
// onCount(n) - скільки рядків (вкладку показуємо гравцям, лише коли є що).
function initGiveawayWinners({ raidId, containerEl, onCount }) {
  const body = containerEl.querySelector('.giveaway-winners-body');

  function render(list) {
    containerEl.hidden = !list.length;
    body.innerHTML = '';
    const groups = new Map();
    list.forEach((w) => {
      if (!groups.has(w.giveawayId)) groups.set(w.giveawayId, []);
      groups.get(w.giveawayId).push(w);
    });
    groups.forEach((rows) => {
      const head = document.createElement('div');
      head.className = 'giveaway-results-title';
      head.textContent = `Розіграш ${formatDateTimeKyiv(rows[0].giveawayAt)} · веде ${rows[0].giveawayBy}`;
      body.appendChild(head);
      rows.forEach((r) => {
        const row = document.createElement('div');
        row.className = `giveaway-result${r.status === 'rerolled' ? ' giveaway-result--rerolled' : ''}`;
        // Колонки (CSS-сітка картки): приз | кількість | наосліп | переможець |
        // видано - тож кількість і "наосліп" окремими комірками, не в вузлі призу.
        row.appendChild(giveawayPrizeNode({ ...r.prize, quantity: 1, hidden: false }));
        const qty = document.createElement('span');
        qty.className = 'giveaway-prize-qty';
        if (r.prize.type !== 'hidden' && r.prize.quantity > 1) qty.textContent = `×${r.prize.quantity}`;
        row.appendChild(qty);
        if (r.prize.hidden && r.prize.type !== 'hidden') {
          const tag = document.createElement('span');
          tag.className = 'raid-chip giveaway-hidden-chip';
          tag.textContent = 'наосліп';
          row.appendChild(tag);
        }
        const who = document.createElement('span');
        who.className = 'giveaway-result-winner';
        who.textContent = r.status === 'void' ? 'ніхто не кинув'
          : r.status === 'rerolled' ? `${r.winner ? r.winner.name : 'ніхто'} - перекинуто`
            : giveawayWinnerText(r.winner, r.tie);
        row.appendChild(who);
        if (r.status === 'done' && r.delivered) {
          const chip = document.createElement('span');
          chip.className = 'raid-chip raid-chip--active giveaway-delivered-chip';
          chip.textContent = 'видано';
          row.appendChild(chip);
        }
        const declined = giveawayDeclinedNode(r.declined);
        if (declined) row.appendChild(declined);
        body.appendChild(row);
      });
    });
  }

  async function refresh() {
    try {
      const { winners } = await apiCall('GET', `/raids/${encodeURIComponent(raidId)}/giveaway/winners`, { token: getSessionToken() });
      render(winners);
      onCount?.(winners.length);
    } catch (err) {
      console.error(err);
    }
  }

  return { refresh };
}

// opts: { raidId, isOfficer(): bool, isRaidCompleted(): bool, bannerEl, settingsEl, upcomingEl?,
//         onResultsChange?(), onUpcomingChange?() }
function initRaidGiveaway(opts) {
  const { raidId, bannerEl, settingsEl, upcomingEl } = opts;
  let state = null; // остання відповідь /giveaway
  let clockOffset = 0; // серверний час - локальний
  let pollTimer = null;
  let tickTimer = null;
  let fetching = false;
  let rolling = false;
  const spunRounds = new Set();
  let spinning = null; // { roundId, until }
  let renderedBeforeStart = null; // раунд, намальований ще до свого старту
  let catalog = null;
  const selected = []; // [{ key, itemId?, gold?, count, hidden, prize }]
  // Золото - кожне додавання окремим призом (500 і 1000 - два раунди), тож
  // ключ унікальний; сума живе в gold, кількість завжди 1.
  let goldSeq = 0;
  const goldEntry = (gold, hidden = true) => ({
    key: `g${++goldSeq}`, gold, count: 1, hidden, prize: { type: 'gold', gold: null }
  });
  // Чернетка обраних призів - щоб перезавантаження сторінки її не скидало.
  const draftKey = `giveawayDraft:${raidId}`;

  function saveDraft() {
    try {
      if (selected.length) {
        localStorage.setItem(draftKey, JSON.stringify(selected.map(({ itemId, gold, count, hidden }) => ({ itemId, gold, count, hidden }))));
      } else {
        localStorage.removeItem(draftKey);
      }
    } catch { /* без сховища - чернетка живе до перезавантаження */ }
    scheduleDraftPush();
  }

  // Чернетка й на сервері: поки вона є, гравці бачать позначку "розіграш
  // скоро" і умови участі. Відправляємо лише те, що відрізняється від уже
  // збереженого на сервері (state.upcoming), з паузою - щоб не слати запит
  // на кожну цифру в полі кількості.
  const DRAFT_PUSH_DELAY_MS = 800;
  let draftPushTimer = null;
  let serverDraftSig = null; // null - ще не знаємо, що на сервері

  function currentCriteria() {
    const boxes = settingsEl?.querySelectorAll('.giveaway-criteria input') || [];
    return Object.fromEntries(GIVEAWAY_CRITERIA.map((c) => {
      const box = [...boxes].find((b) => b.dataset.criterion === c.key);
      return [c.key, box ? box.checked : false];
    }));
  }

  // '' - чернетки немає. У події умови зберігаються й без призів (анонс з
  // умовами там видно з самого створення).
  function draftSig(prizes, criteria) {
    return prizes.length || opts.isEvent ? JSON.stringify({ prizes, criteria }) : '';
  }

  function localDraftPrizes() {
    return selected.map((s) => (s.itemId != null
      ? { itemId: s.itemId, count: s.count, hidden: s.hidden }
      : { gold: s.gold, count: 1, hidden: s.hidden }));
  }

  function scheduleDraftPush() {
    if (!opts.isOfficer() || !catalog?.prizes) return;
    clearTimeout(draftPushTimer);
    draftPushTimer = setTimeout(async () => {
      const prizes = localDraftPrizes();
      const criteria = currentCriteria();
      const sig = draftSig(prizes, criteria);
      // Що на сервері, ще невідомо - не перезаписуємо його локальними
      // галочками за замовчуванням; applyState сам вирішить, коли дізнається.
      if (serverDraftSig === null || sig === serverDraftSig) return;
      try {
        await apiCall('PUT', `/raids/${raidId}/giveaway/draft`, { token: getSessionToken(), body: { prizes, criteria } });
        serverDraftSig = sig;
        // Анонс у власній інфо-панелі офіцера - одразу, а не з наступним snapshot.
        fetchState();
      } catch (err) {
        console.error(err);
      }
    }, DRAFT_PUSH_DELAY_MS);
  }

  // Після завантаження каталогу: лише призи, що є в ньому (каталог міг змінитись).
  function loadDraft() {
    let draft = [];
    try { draft = JSON.parse(localStorage.getItem(draftKey) || '[]'); } catch { draft = []; }
    if (!Array.isArray(draft)) draft = [];
    // Локально порожньо - підхоплюємо чернетку з сервера (інший пристрій чи
    // інший офіцер) разом з її умовами.
    if (!draft.length && Array.isArray(state?.upcoming?.prizes)) {
      draft = state.upcoming.prizes;
      settingsEl.querySelectorAll('.giveaway-criteria input').forEach((box) => {
        const value = state.upcoming.criteria?.[box.dataset.criterion];
        if (typeof value === 'boolean') box.checked = value;
      });
    }
    draft.forEach((d) => {
      const count = Math.max(1, Math.min(GIVEAWAY_MAX_COUNT, Number(d.count) || 1));
      if (d.itemId != null) {
        const p = catalog.prizes.find((x) => x.id === Number(d.itemId));
        if (!p) return;
        selected.push({ key: `i${p.id}`, itemId: p.id, count, hidden: Boolean(d.hidden), prize: { type: 'item', itemId: p.id, icon: p.icon, name: p.name, quality: p.quality } });
      } else if (Number.isInteger(d.gold) && d.gold > 0) {
        selected.push(goldEntry(Math.min(GIVEAWAY_MAX_GOLD, d.gold), Boolean(d.hidden)));
      }
    });
  }
  const dismissKey = `giveawayDismissed:${raidId}`;
  // Згорнутий банер (id розіграшу) - новий розіграш знову відкривається.
  const collapseKey = `giveawayCollapsed:${raidId}`;
  let collapsedFallback = null;

  const serverNow = () => Date.now() + clockOffset;
  let draftStamp = null;

  // Синхронізація годинника за Крістіаном (як NTP): серверний час відповідає
  // середині запиту, похибка - до половини його тривалості. Беремо замір із
  // найкоротшим запитом (найточніший); повільні відповіді годинник не зсувають.
  // Кращий замір "старіє" (+1 мс до похибки за секунду) - щоб годинник
  // зрештою підлаштувався, якщо локальний дрейфує.
  let bestClock = null; // { offset, error, at }
  function sampleClock(serverIso, sentAt, receivedAt) {
    const error = (receivedAt - sentAt) / 2;
    const offset = Date.parse(serverIso) - (sentAt + receivedAt) / 2;
    const aged = bestClock ? bestClock.error + (receivedAt - bestClock.at) / 1000 : Infinity;
    if (error <= aged) {
      bestClock = { offset, error, at: receivedAt };
      clockOffset = offset;
    }
  }

  async function fetchState() {
    if (fetching) return;
    fetching = true;
    try {
      const sentAt = Date.now();
      const data = await apiCall('GET', `/raids/${raidId}/giveaway`, { token: getSessionToken() });
      sampleClock(data.serverNow, sentAt, Date.now());
      applyState(data);
    } catch (err) {
      console.error(err);
    } finally {
      fetching = false;
    }
  }

  // Смужка прогресу раунду: щокадру ширина = частка часу, що лишилась.
  let progressFrame = null;
  function paintProgress(fill) {
    const start = Number(fill.dataset.start);
    const end = Number(fill.dataset.end);
    const frac = Math.max(0, Math.min(1, (end - serverNow()) / (end - start)));
    fill.style.transform = `scaleX(${frac})`;
  }
  function startProgressLoop() {
    if (progressFrame) return;
    const step = () => {
      const fill = bannerEl.querySelector('.giveaway-progress-bar');
      if (!fill) { progressFrame = null; return; }
      paintProgress(fill);
      progressFrame = requestAnimationFrame(step);
    };
    progressFrame = requestAnimationFrame(step);
  }

  function applyState(data) {
    // Годинник - лише з fetchState (там відомий час запиту); тут - перший
    // раз, поки замірів ще немає.
    if (!bestClock) clockOffset = Date.parse(data.serverNow) - Date.now();
    const prevRounds = new Map((state?.giveaway?.rounds || []).map((r) => [r.id, r.status]));
    const resultsSig = (s) => (s?.giveaway?.rounds || [])
      .filter((r) => r.status !== 'active' && r.status !== 'pending')
      .map((r) => `${r.id}:${r.status}:${r.delivered ? 1 : 0}:${r.winner?.discordId || ''}`).join('|');
    const prevSig = state ? resultsSig(state) : null;
    state = data;
    // Заглушка зі snapshot (розіграшів ще не було) поля upcoming не має - що
    // в чернетці на сервері, з неї невідомо.
    if (opts.isOfficer() && 'upcoming' in data) {
      const up = data.upcoming;
      const firstSync = serverDraftSig === null;
      serverDraftSig = up && Array.isArray(up.prizes) ? draftSig(up.prizes, up.criteria) : '';
      if (firstSync && catalog?.prizes) {
        // Каталог (і форма) готові раніше за стан сервера: локальних призів
        // немає - беремо умови із сервера; є - досилаємо їх на сервер.
        if (!selected.length && up && Array.isArray(up.prizes)) {
          loadDraft(); // призи й умови серверної чернетки
          renderSelected();
        } else if (selected.length) {
          scheduleDraftPush();
        }
      }
    }
    if (prevSig !== null && resultsSig(state) !== prevSig) opts.onResultsChange?.();
    // Рулетка - для раунду, що щойно закрився (на очах у гравця або нещодавно).
    const g = state.giveaway;
    if (g && !spinning) {
      const justDone = g.rounds.find((r) => (r.status === 'done' || r.status === 'void')
        && !spunRounds.has(r.id)
        && r.endsAt && serverNow() - Date.parse(r.endsAt) < GIVEAWAY_SPIN_RECENT_MS
        && (prevRounds.get(r.id) === 'active' || !prevRounds.size));
      g.rounds.filter((r) => r.status !== 'active' && r.status !== 'pending').forEach((r) => {
        if (r !== justDone) spunRounds.add(r.id);
      });
      if (justDone && justDone.status === 'done' && justDone.rolls.length > 1 && !giveawayReducedMotion()) {
        spunRounds.add(justDone.id);
        spinning = { roundId: justDone.id, until: Date.now() + GIVEAWAY_SPIN_MS + 1500, started: false };
      } else if (justDone) {
        spunRounds.add(justDone.id);
      }
    }
    render();
    schedule();
  }

  function schedule() {
    clearTimeout(pollTimer);
    clearInterval(tickTimer);
    const active = state?.giveaway?.status === 'active';
    if (active && !opts.isRaidCompleted()) {
      pollTimer = setTimeout(fetchState, document.hidden ? GIVEAWAY_POLL_MS * 4 : GIVEAWAY_POLL_MS);
      tickTimer = setInterval(tick, 250);
    }
  }

  // Щосекундне оновлення таймерів без запиту; кінець раунду - одразу запит.
  function tick() {
    const round = activeRound();
    if (!round) return;
    const end = Date.parse(round.endsAt);
    const timerEl = bannerEl.querySelector('.giveaway-timer');
    const now = serverNow();
    const start = Date.parse(round.startsAt);
    if (now < start) {
      // Перший раунд - старт усього розіграшу, далі - анонс наступного.
      const first = !state.giveaway.rounds.some((r) => r.id !== round.id && r.startsAt);
      const left = Math.ceil((start - now) / 1000);
      if (timerEl) timerEl.textContent = first ? `Розіграш почнеться через ${left} с` : `Наступний раунд почнеться через ${left} с`;
      return;
    }
    // Раунд щойно почався - один раз перемальовуємо (кнопка стає активною).
    if (renderedBeforeStart === round.id) {
      renderedBeforeStart = null;
      render();
      return;
    }
    if (timerEl) timerEl.textContent = `${Math.max(0, Math.ceil((end - now) / 1000))} с`;
    if (now >= end) fetchState();
  }

  // Керує розіграшем лише офіцер, що його почав (рішення сервера).
  function canManage() {
    return Boolean(state?.canManage);
  }

  function activeRound() {
    return state?.giveaway?.rounds.find((r) => r.status === 'active') || null;
  }

  // ---------- банер ----------

  function render() {
    // Поки крутиться рулетка, банер не перемальовуємо - інакше оновлення
    // стану (кожні кілька секунд) обірвало б анімацію. Так само - барабани кидка.
    if (!(spinning && spinning.started) && !rolling) renderBanner();
    renderSettings();
    renderUpcoming();
  }

  // ---------- анонс "розіграш скоро" (вкладка "Лудоманія", гравцям) ----------

  // Octicons info-16.
  const INFO_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>';
  // Octicons check-16 / x-16.
  const CHECK_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>';

  // Анонс зараз актуальний: є чернетка, розіграш не йде, рейд не завершено.
  function currentUpcoming() {
    return state?.upcoming && !opts.isRaidCompleted() ? state.upcoming : null;
  }

  // Картка на вкладці - лише гравцям (офіцер там бачить саму форму); ту саму
  // інформацію всім показує інфо-панель сторінки (fillUpcomingList).
  let upcomingSig = 'null';
  function renderUpcoming() {
    const up = currentUpcoming();
    const sig = JSON.stringify(up);
    if (sig !== upcomingSig) {
      upcomingSig = sig;
      opts.onUpcomingChange?.();
    }
    if (!upcomingEl) return;
    const show = Boolean(up) && !opts.isOfficer();
    upcomingEl.hidden = !show;
    if (show) fillUpcomingList(upcomingEl.querySelector('.giveaway-upcoming-list'), up);
  }

  // Умови участі зі статусом гравця (✓/✗) - у список ul.
  function fillUpcomingList(list, up) {
    list.innerHTML = '';
    const enabled = GIVEAWAY_CRITERIA.filter((c) => !c.rule && up.criteria?.[c.key]);
    if (!enabled.length) {
      const li = document.createElement('li');
      li.className = 'giveaway-upcoming-item giveaway-upcoming-item--ok';
      li.textContent = 'Умов немає - беруть участь усі.';
      list.appendChild(li);
    }
    enabled.forEach((c) => {
      const check = up.checks?.[c.key];
      const ok = Boolean(check?.ok);
      const li = document.createElement('li');
      li.className = `giveaway-upcoming-item giveaway-upcoming-item--${ok ? 'ok' : 'fail'}`;
      li.insertAdjacentHTML('beforeend', ok ? CHECK_ICON : GIVEAWAY_CLOSE_ICON);
      const text = document.createElement('span');
      text.className = 'giveaway-upcoming-text';
      text.textContent = c.label;
      li.appendChild(text);
      if (c.key === 'gearScore') {
        const hint = document.createElement('span');
        hint.className = 'giveaway-upcoming-note giveaway-upcoming-note--ok';
        const profileLink = document.createElement('a');
        profileLink.href = '../../account/';
        profileLink.textContent = 'гравця';
        hint.append('(вказується у профілі ', profileLink, ')');
        li.appendChild(hint);
      }
      // Пояснення - лише коли воно конкретніше за саму умову (які персонажі
      // без GS, на кому штраф); "не записаний"/"немає софтів" лише повторили б її.
      if (check?.note && (c.key === 'guildMember' || (!ok && (c.key === 'gearScore' || c.key === 'noPenalties')))) {
        const note = document.createElement('span');
        note.className = ok ? 'giveaway-upcoming-note giveaway-upcoming-note--ok' : 'giveaway-upcoming-note';
        note.textContent = ok ? `(${check.note})` : check.note;
        li.appendChild(note);
      }
      list.appendChild(li);
    });
    // Правила, не умови: без ✓/✗, з іконкою "інфо".
    [
      ...(up.criteria?.winLimit ? [`Один гравець виграє не більше ${GIVEAWAY_MAX_WINS} лотів за рейд - далі призи розігрують без нього.`] : []),
      'Однакові найвищі роли - сервер сам перекидає кубик між ними, доки не лишиться один переможець.'
    ].forEach((textValue) => {
      const rule = document.createElement('li');
      rule.className = 'giveaway-upcoming-item giveaway-upcoming-item--rule';
      rule.insertAdjacentHTML('beforeend', INFO_ICON);
      const ruleText = document.createElement('span');
      ruleText.className = 'giveaway-upcoming-text';
      ruleText.textContent = textValue;
      rule.appendChild(ruleText);
      list.appendChild(rule);
    });
  }

  // Режим фокусу: поки банер розгорнутий, решта сторінки розмита й
  // неактивна (inert - ні миша, ні Tab, ні скрінрідер). Модалки й тултіпи
  // лежать поза .container і лишаються робочими.
  function applyFocus(on) {
    document.body.classList.toggle('giveaway-focus', on);
    const targets = [
      document.querySelector('.topbar'),
      ...document.querySelectorAll('.container-inner > :not(#raidContent)'),
      ...[...bannerEl.parentElement.children].filter((el) => el !== bannerEl)
    ];
    targets.forEach((el) => { if (el) el.inert = on; });
  }

  function isCollapsed(g) {
    try { return localStorage.getItem(collapseKey) === String(g.id); } catch { return collapsedFallback === g.id; }
  }

  function setCollapsed(g, value) {
    collapsedFallback = value ? g.id : null;
    try {
      if (value) localStorage.setItem(collapseKey, String(g.id));
      else localStorage.removeItem(collapseKey);
    } catch { /* без сховища - лише до перезавантаження */ }
    // Згорнули посеред рулетки - анімацію не дочікуємо.
    if (value) spinning = null;
    renderBanner();
  }

  function renderBanner() {
    bannerEl.innerHTML = '';
    bannerEl.classList.remove('giveaway-banner--collapsed');
    const g = state?.giveaway;
    const dismissed = (() => { try { return localStorage.getItem(dismissKey) === String(g?.id); } catch { return false; } })();
    if (!g || g.status === 'cancelled' || (g.status === 'finished' && dismissed && !spinning)) {
      bannerEl.hidden = true;
      applyFocus(false);
      return;
    }
    bannerEl.hidden = false;

    // Згорнутий - вузька смужка без фокусу; клік повертає банер.
    if (isCollapsed(g)) {
      // Рулетка, що ще не почалась, у згорнутому вигляді не крутиться.
      if (spinning && !spinning.started) spinning = null;
      bannerEl.classList.add('giveaway-banner--collapsed');
      const strip = document.createElement('div');
      strip.className = 'giveaway-strip';
      const label = document.createElement('span');
      label.className = 'giveaway-title';
      label.innerHTML = GIVEAWAY_GIFT_ICON;
      const text = document.createElement('span');
      text.textContent = g.status === 'finished' ? `${giveawayTitleWord()} завершено` : 'Іде розіграш';
      label.appendChild(text);
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'link-button-std giveaway-strip-back';
      back.textContent = 'Повернутись';
      back.addEventListener('click', () => setCollapsed(g, false));
      strip.append(label, back);
      bannerEl.appendChild(strip);
      applyFocus(false);
      return;
    }
    applyFocus(true);

    const head = document.createElement('div');
    head.className = 'giveaway-head';
    const title = document.createElement('span');
    title.className = 'giveaway-title';
    title.innerHTML = GIVEAWAY_GIFT_ICON;
    const played = g.rounds.filter((r) => r.status !== 'rerolled');
    const round = activeRound();
    // Поки крутиться рулетка - номер того призу, що розігрувався.
    const shown = spinning ? g.rounds.find((r) => r.id === spinning.roundId) : round;
    const titleText = document.createElement('span');
    const word = giveawayTitleWord();
    titleText.textContent = g.status === 'finished' ? `${word} завершено`
      : shown ? `${word} · приз ${played.indexOf(shown) + 1} з ${played.length}` : word;
    title.appendChild(titleText);
    head.appendChild(title);
    let closeBtn = null;
    if (canManage() && g.status === 'active') {
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'link-button-std link-button-std--danger';
      cancel.textContent = 'Скасувати розіграш';
      cancel.addEventListener('click', async () => {
        if (!(await giveawayConfirm('Скасувати розіграш? Незіграні призи не розіграються.', 'Скасувати розіграш'))) return;
        await officerAction('POST', `/raids/${raidId}/giveaway/cancel`);
      });
      head.appendChild(cancel);
    } else if (opts.isOfficer() && g.status === 'active') {
      const owner = document.createElement('span');
      owner.className = 'giveaway-owner'; // не .giveaway-timer - його переписує tick()
      owner.textContent = `Веде: ${g.createdBy}`;
      head.appendChild(owner);
    } else if (g.status === 'finished') {
      const close = document.createElement('button');
      close.type = 'button';
      // Закрити (хрестик) - сховати завершений розіграш остаточно.
      close.className = 'raid-icon-btn tooltipped tooltipped--sw giveaway-close-btn';
      close.setAttribute('aria-label', 'Закрити розіграш');
      close.innerHTML = GIVEAWAY_CLOSE_ICON;
      close.addEventListener('click', () => {
        // Офіцер-ведучий не ховає банер, поки є невидані призи: "видано" є лише тут.
        const undelivered = canManage() ? g.rounds.filter((r) => r.status === 'done' && !r.delivered) : [];
        if (undelivered.length) {
          const list = undelivered.map((r) => `${giveawayPrizeLook(r.prize).name} - ${r.winner.name}`).join('; ');
          showMessageModal(`Спершу познач видачу всіх призів. Ще не видано: ${list}.`, 'Розіграш');
          return;
        }
        try { localStorage.setItem(dismissKey, String(g.id)); } catch { /* без сховища - просто ховаємо зараз */ }
        bannerEl.hidden = true;
        applyFocus(false);
      });
      closeBtn = close;
    }
    // "Згорнути" (риска) - будь-коли (і гравцю, і офіцеру): сторінка повертається
    // до звичного вигляду, лишається смужка "Повернутись".
    const collapse = document.createElement('button');
    collapse.type = 'button';
    collapse.className = 'raid-icon-btn tooltipped tooltipped--sw giveaway-collapse-btn';
    collapse.setAttribute('aria-label', 'Згорнути розіграш');
    collapse.innerHTML = GIVEAWAY_MINIMIZE_ICON;
    collapse.addEventListener('click', () => setCollapsed(g, true));
    head.appendChild(collapse);
    // Порядок як у вікнах: "Згорнути", потім "Закрити".
    if (closeBtn) head.appendChild(closeBtn);
    bannerEl.appendChild(head);

    if (spinning) {
      renderSpin(g.rounds.find((r) => r.id === spinning.roundId));
    } else if (round) {
      renderRound(round);
    } else if (g.waitingForOfficer) {
      renderWaiting(g);
    }
    renderResults(g);
  }

  // Між раундами: наступний стартує лише з дії офіцера - позначки "видано"
  // або кнопки "Наступний раунд" (коли видавати нічого).
  function renderWaiting(g) {
    const box = document.createElement('div');
    box.className = 'giveaway-round giveaway-waiting';
    const left = g.rounds.filter((r) => r.status === 'pending').length;
    const text = document.createElement('div');
    text.className = 'giveaway-action giveaway-action--note';
    const undelivered = g.rounds.filter((r) => r.status === 'done' && !r.delivered);
    if (!canManage()) {
      text.textContent = `Очікуємо, поки ${g.createdBy || 'офіцер'} розпочне наступний раунд (призів у черзі: ${left}).`;
      box.appendChild(text);
    } else if (undelivered.length) {
      text.textContent = `Познач «видано» у результатах, щоб розпочати наступний раунд (призів у черзі: ${left}).`;
      box.appendChild(text);
    } else {
      text.textContent = `Призів у черзі: ${left}.`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'compare-btn giveaway-next-btn';
      btn.textContent = 'Наступний раунд';
      btn.disabled = opts.isRaidCompleted();
      btn.addEventListener('click', () => {
        btn.disabled = true;
        officerAction('POST', `/raids/${raidId}/giveaway/next`);
      });
      box.append(text, btn);
    }
    bannerEl.appendChild(box);
  }

  function renderRound(round) {
    const box = document.createElement('div');
    box.className = 'giveaway-round';
    const prizeRow = document.createElement('div');
    prizeRow.className = 'giveaway-current-prize';
    prizeRow.appendChild(giveawayPrizeNode(round.prize, 'medium'));
    const timer = document.createElement('span');
    timer.className = 'giveaway-timer';
    prizeRow.appendChild(timer);
    box.appendChild(prizeRow);

    const now = serverNow();
    const started = now >= Date.parse(round.startsAt);
    renderedBeforeStart = started ? null : round.id;
    if (started) {
      const bar = document.createElement('div');
      bar.className = 'giveaway-progress';
      bar.innerHTML = '<div class="giveaway-progress-bar"></div>';
      box.appendChild(bar);
      // Ширину щокадру рахує animateProgress() як функцію часу - тож
      // перемальовування банера (нова смужка) продовжує з тієї ж точки.
      const fill = bar.firstChild;
      fill.dataset.start = String(Date.parse(round.startsAt));
      fill.dataset.end = String(Date.parse(round.endsAt));
      paintProgress(fill);
      startProgressLoop();
    }

    const me = state.me;
    const action = document.createElement('div');
    action.className = 'giveaway-action';
    if (me?.roll != null) {
      const slot = rollSlot(round, 'static');
      slot.showCombo(me.roll);
      const mine = document.createElement('span');
      mine.className = 'giveaway-my-roll';
      mine.textContent = `Твій рол: ${me.roll}`;
      action.classList.add('giveaway-action--slot');
      action.append(slot.el, mine);
    } else if (me?.winLimitReached) {
      action.textContent = `Ти вже виграв ${GIVEAWAY_MAX_WINS} лоти в цьому рейді - решту призів розіграють без тебе. Дай шанс іншим!`;
      action.classList.add('giveaway-action--note');
    } else if (me?.excluded) {
      action.textContent = 'Цей приз перекидається без тебе - ти вже його вигравав.';
      action.classList.add('giveaway-action--note');
    } else if (me && !me.eligible) {
      action.classList.add('giveaway-action--note');
      const lead = document.createElement('div');
      lead.textContent = 'Щоб узяти участь, бракує:';
      const ul = document.createElement('ul');
      me.missing.forEach((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        ul.appendChild(li);
      });
      action.append(lead, ul);
    } else if (me) {
      const slot = rollSlot(round, 'button');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'compare-btn giveaway-roll-btn';
      btn.innerHTML = `${GIVEAWAY_SPIN_ICON}<span class="giveaway-roll-label">Крутити барабани</span>`;
      btn.disabled = !started || rolling;
      slot.lever.disabled = btn.disabled;
      btn.addEventListener('click', () => roll(btn, slot));
      slot.lever.addEventListener('click', () => roll(btn, slot));
      action.classList.add('giveaway-action--slot');
      action.append(slot.el, btn);
    }
    box.appendChild(action);

    box.appendChild(rollsList(round.rolls, null));
    bannerEl.appendChild(box);
    setTimeout(tick, 0);
  }

  function rollsList(rolls, winnerId) {
    const list = document.createElement('ol');
    list.className = 'giveaway-rolls';
    if (!rolls.length) {
      const li = document.createElement('li');
      li.className = 'giveaway-rolls-empty';
      li.textContent = 'Ще ніхто не кинув';
      list.appendChild(li);
      return list;
    }
    rolls.forEach((r) => {
      const li = document.createElement('li');
      if (r.discordId === winnerId) li.classList.add('giveaway-rolls-winner');
      if (r.discordId === state.me?.discordId) li.classList.add('giveaway-rolls-mine');
      const name = document.createElement('span');
      name.textContent = r.name;
      const value = document.createElement('span');
      value.className = 'giveaway-rolls-value';
      value.textContent = r.tieRoll != null ? `${r.roll} · перекидання ${r.tieRoll}` : String(r.roll);
      if (r.tieRoll != null) {
        value.setAttribute('aria-label', 'Нічия на першому місці - сервер перекинув кубик між тими, хто зрівнявся');
        applyAutoTooltip(value);
      }
      li.append(name, value);
      list.appendChild(li);
    });
    return list;
  }

  function slotFestive() {
    return Boolean(opts.isEvent) || document.documentElement.dataset.season === 'winter';
  }

  // Символи автомата кидка: джекпот (золото), призи цього розіграшу (крім
  // тих, що наосліп), далі типові призи.
  function rollSymbols() {
    const icons = [GIVEAWAY_SLOT_JACKPOT_ICON];
    const add = (icon) => { if (icon && !icons.includes(icon) && icons.length < GIVEAWAY_SLOT_SYMBOLS) icons.push(icon); };
    (state?.giveaway?.rounds || []).forEach((r) => { if (r.prize.type === 'item' && !r.prize.hidden) add(r.prize.icon); });
    GIVEAWAY_SLOT_FILLER_ICONS.forEach(add);
    return icons;
  }

  // Автомат для власного кидка. Кожен барабан - ті самі символи двічі, але
  // зі зсувом, щоб барабани не крутились синхронно однаковою стрічкою.
  function rollSlot(round, lever) {
    const icons = rollSymbols();
    const k = icons.length;
    const orders = [0, 1, 2].map((i) => [...icons.keys(), ...icons.keys()].map((_, j, arr) => arr[(j + i * 3) % arr.length]));
    const slot = createGiveawaySlot({
      reels: orders.map((order) => ({ cells: order.map((s) => giveawaySlotIconCell(icons[s])) })),
      lever,
      festive: slotFestive()
    });
    const indexOf = (reel, symbol) => orders[reel].indexOf(symbol);
    const comboFor = (value) => giveawaySlotCombo(value, k, 0, round.id * 131 + value * 7);
    // Стан до кидка - три різні символи.
    [0, 1, 2].forEach((i) => slot.set(i, (round.id + i * 2) % orders[i].length));
    slot.showCombo = (value) => {
      const combo = comboFor(value);
      combo.stops.forEach((s, i) => slot.set(i, indexOf(i, s)));
      requestAnimationFrame(() => slot.mark(combo.match, combo.tier));
      slot.show(value, false);
    };
    slot.playCombo = async (value) => {
      const combo = comboFor(value);
      await Promise.all(combo.stops.map((s, i) => giveawayDelay(250 + i * 450).then(() => slot.stop(i, indexOf(i, s), 800 + i * 150))));
      slot.mark(combo.match, combo.tier);
      if (combo.tier === 'jackpot') bannerEl.dispatchEvent(new CustomEvent('giveaway:winner', { bubbles: true }));
      await slot.show(value, true);
      await giveawayDelay(combo.tier === 'none' ? 700 : 1300);
    };
    return slot;
  }

  async function roll(btn, slot) {
    if (rolling) return;
    rolling = true;
    btn.disabled = true;
    btn.classList.add('giveaway-roll-btn--spinning');
    slot.lever.disabled = true;
    // Барабани крутяться одразу - очікування відповіді сховане в анімації.
    const animate = !giveawayReducedMotion();
    if (animate) {
      slot.pull();
      slot.spin();
    }
    let data;
    try {
      data = await apiCall('POST', `/raids/${raidId}/giveaway/roll`, { token: getSessionToken() });
    } catch (err) {
      rolling = false;
      showMessageModal(err.message, 'Розіграш');
      fetchState();
      return;
    }
    const value = data.me?.roll;
    if (animate && value != null) await slot.playCombo(value);
    rolling = false;
    applyState(data);
  }

  // Рулетка: стрічка з іменами тих, хто кинув, зупиняється на переможці,
  // якого вже визначив сервер.
  function renderSpin(round) {
    const box = document.createElement('div');
    box.className = 'giveaway-round';
    const prizeRow = document.createElement('div');
    prizeRow.className = 'giveaway-current-prize';
    // Приз наосліп гравці бачать лише разом із переможцем - коли рулетка
    // зупиниться (офіцер, що веде розіграш, - одразу; інші офіцери - як гравці).
    const revealLater = Boolean(round.prize.hidden) && !canManage();
    prizeRow.appendChild(giveawayPrizeNode(revealLater ? { type: 'hidden' } : round.prize, 'medium'));
    box.appendChild(prizeRow);

    // Автомат: по краях - барабани з призом раунду (зупиняються на ньому,
    // так відкривається й приз наосліп), у центрі - широкий барабан з іменами.
    const prizeIcon = giveawayPrizeLook(round.prize).icon;
    const icons = [prizeIcon, ...GIVEAWAY_SLOT_FILLER_ICONS.filter((ic) => ic !== prizeIcon).slice(0, 5)];
    const sideOrders = [[0, 3, 1, 5, 2, 4], [0, 4, 2, 5, 1, 3]];
    const names = [...new Set(round.rolls.map((r) => r.name))];
    const nameCells = [];
    while (nameCells.length < 8) nameCells.push(...names);
    const slot = createGiveawaySlot({
      reels: [
        { cells: sideOrders[0].map((s) => giveawaySlotIconCell(icons[s])) },
        { cells: nameCells.map((n) => giveawaySlotTextCell(n)), wide: true },
        { cells: sideOrders[1].map((s) => giveawaySlotIconCell(icons[s])) }
      ],
      lever: 'static',
      festive: slotFestive()
    });
    slot.el.classList.add('giveaway-slot--spin');
    const winIdx = nameCells.indexOf(round.winner.name);
    box.appendChild(slot.el);
    const result = document.createElement('div');
    result.className = 'giveaway-spin-result';
    box.appendChild(result);
    bannerEl.appendChild(box);

    const showWinner = () => {
      if (revealLater) prizeRow.replaceChildren(giveawayPrizeNode(round.prize, 'medium'));
      slot.mark([0, 1, 2], 'win');
      result.textContent = `Виграв ${giveawayWinnerText(round.winner, roundTie(round))}`;
    };
    const runOnce = !spinning.started;
    spinning.started = true;
    if (!runOnce || giveawayReducedMotion()) {
      [0, 2].forEach((i) => slot.set(i, 0));
      slot.set(1, winIdx);
      slot.show(round.winner.roll, false);
      showWinner();
      if (runOnce) setTimeout(() => { spinning = null; render(); }, 1500);
      return;
    }
    // Призові барабани зупиняються першими, ім'я - останнім і найдовше.
    [0, 1, 2].forEach((i) => slot.set(i, (round.id + i * 3) % 6));
    slot.pull();
    slot.spin();
    Promise.all([
      giveawayDelay(1300).then(() => slot.stop(0, 0, 900)),
      giveawayDelay(1900).then(() => slot.stop(2, 0, 900)),
      giveawayDelay(2400).then(() => slot.stop(1, winIdx, 1700))
    ]).then(async () => {
      showWinner();
      // Зимовий режим (scripts/winter.js) сипле сніжинки над банером.
      bannerEl.dispatchEvent(new CustomEvent('giveaway:winner', { bubbles: true }));
      await slot.show(round.winner.roll, true);
      setTimeout(() => { spinning = null; render(); }, 1500);
    });
  }

  function renderResults(g) {
    // Розіграш зупинили достроково - лоти, які так і не розіграли (раунд не
    // почався або його перервало скасування), не показуємо (як і воркер у /winners).
    const unplayed = (r) => r.status === 'void' && (!r.startsAt
      || (g.status === 'cancelled' && g.finishedAt && Date.parse(r.endsAt) > Date.parse(g.finishedAt)));
    const finished = g.rounds.filter((r) => ['done', 'void', 'rerolled'].includes(r.status)
      && !unplayed(r)
      && !(spinning && r.id === spinning.roundId));
    if (!finished.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'giveaway-results';
    const h = document.createElement('div');
    h.className = 'giveaway-results-title';
    h.textContent = 'Результати';
    wrap.appendChild(h);
    const officer = canManage();
    finished.forEach((r) => {
      const row = document.createElement('div');
      row.className = `giveaway-result${r.status === 'rerolled' ? ' giveaway-result--rerolled' : ''}`;
      row.appendChild(giveawayPrizeNode(r.prize));
      const who = document.createElement('span');
      who.className = 'giveaway-result-winner';
      who.textContent = r.status === 'void' ? 'ніхто не кинув'
        : r.status === 'rerolled' ? `${r.winner ? r.winner.name : 'ніхто'} - перекинуто`
          : giveawayWinnerText(r.winner, roundTie(r));
      row.appendChild(who);
      if (officer && r.status === 'done') {
        const label = document.createElement('label');
        label.className = 'raid-filter-checkbox giveaway-delivered';
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = r.delivered;
        box.addEventListener('change', () => officerAction('POST', `/raids/${raidId}/giveaway/rounds/${r.id}/delivered`, { delivered: box.checked }));
        label.append(box, document.createTextNode('видано'));
        row.appendChild(label);
      } else if (r.status === 'done' && r.delivered) {
        const chip = document.createElement('span');
        chip.className = 'raid-chip raid-chip--active';
        chip.textContent = 'видано';
        row.appendChild(chip);
      }
      // Переможець відмовився - приз наступному за ролом (і після завершення рейду).
      if (officer && r.status === 'done' && !r.delivered && r.next) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'link-button-std';
        btn.textContent = 'Віддати наступному';
        btn.addEventListener('click', async () => {
          const { names, roll } = r.next;
          const prize = `${giveawayPrizeLook(r.prize).name}${r.prize.quantity > 1 ? ` ×${r.prize.quantity}` : ''}`;
          const to = names.length > 1
            ? `Приз отримає хтось із рівних (рол ${roll}): ${names.join(', ')} - сервер перекине кубик між ними.`
            : `Приз отримає ${names[0]} (рол ${roll}).`;
          if (!(await giveawayConfirm(`${r.winner.name} відмовляється від «${prize}». ${to}`, 'Віддати'))) return;
          await officerAction('POST', `/raids/${raidId}/giveaway/rounds/${r.id}/pass`, { from: r.winner.discordId });
        });
        row.appendChild(btn);
      }
      if (officer && (r.status === 'done' || r.status === 'void') && !r.delivered && !opts.isRaidCompleted()) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'link-button-std';
        btn.textContent = 'Перекинути';
        btn.addEventListener('click', async () => {
          const text = r.winner ? `Розіграти приз ще раз без ${r.winner.name}?` : 'Розіграти приз ще раз?';
          if (!(await giveawayConfirm(text, 'Так'))) return;
          await officerAction('POST', `/raids/${raidId}/giveaway/rounds/${r.id}/reroll`);
        });
        row.appendChild(btn);
      }
      const declined = giveawayDeclinedNode(r.declined);
      if (declined) row.appendChild(declined);
      wrap.appendChild(row);
    });
    bannerEl.appendChild(wrap);
  }

  async function officerAction(method, path, body) {
    try {
      const data = await apiCall(method, path, { token: getSessionToken(), body });
      applyState(data);
    } catch (err) {
      showMessageModal(err.message, 'Розіграш');
    }
  }

  // ---------- форма старту (вкладка "Налаштування") ----------

  function renderSettings() {
    if (!settingsEl) return;
    const officer = opts.isOfficer();
    settingsEl.hidden = !officer;
    if (!officer) return;
    const active = state?.giveaway?.status === 'active';
    const note = settingsEl.querySelector('.giveaway-settings-active');
    const form = settingsEl.querySelector('.giveaway-form');
    if (note) note.hidden = !active;
    if (form) form.hidden = active || opts.isRaidCompleted();
    if (!form || active) return;
    if (!catalog) loadCatalog();
  }

  // Предмети, додані офіцерами, - не в статичному data/item-icons.json:
  // їхні іконки й описи (з Wowhead) кладемо в спільну мапу підказок сторінки.
  function registerCatalogTooltips() {
    if (typeof itemIconData !== 'object' || !itemIconData) return;
    catalog.prizes.forEach((p) => {
      if (p.tooltip && !itemIconData[p.id]) itemIconData[p.id] = { icon: p.icon, quality: p.quality, tooltip: p.tooltip };
    });
  }

  async function loadCatalog() {
    catalog = { loading: true };
    try {
      catalog = await apiCall('GET', `/raids/${raidId}/giveaway/prizes`, { token: getSessionToken() });
      buildForm();
    } catch (err) {
      catalog = null;
      console.error(err);
    }
  }

  function buildForm() {
    const form = settingsEl.querySelector('.giveaway-form');
    const categorySelect = form.querySelector('.giveaway-category');
    const search = form.querySelector('.giveaway-search');
    const list = form.querySelector('.giveaway-catalog');
    categorySelect.innerHTML = '<option value="">Усі призи</option>';
    categorySelect.add(new Option('Золото', GIVEAWAY_GOLD_CATEGORY));
    catalog.categories.forEach((c) => categorySelect.add(new Option(c.label, c.key)));

    const renderCatalog = () => {
      const q = search.value.trim().toLocaleLowerCase('en');
      const cat = categorySelect.value;
      list.innerHTML = '';
      // Золото - першим рядком каталогу; сума - у полі обраного призу.
      if ((!cat || cat === GIVEAWAY_GOLD_CATEGORY) && (!q || 'золото gold'.includes(q))) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'giveaway-catalog-item';
        btn.appendChild(giveawayPrizeNode({ type: 'gold', gold: null }));
        btn.addEventListener('click', () => addPrize(goldEntry(GIVEAWAY_DEFAULT_GOLD)));
        list.appendChild(btn);
      }
      if (cat === GIVEAWAY_GOLD_CATEGORY) return;
      catalog.prizes
        .filter((p) => (!cat || p.category === cat) && (!q || p.name.toLocaleLowerCase('en').includes(q) || String(p.id) === q))
        .forEach((p) => {
          // Рядок: кнопка-призу (додає в обрані) + "×" (прибрати з каталогу,
          // лише офіцерам гільдії) - дві кнопки поруч, не одна в одній.
          const row = document.createElement('div');
          row.className = 'giveaway-catalog-row';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'giveaway-catalog-item';
          // Підказка - на весь рядок, не лише на назву.
          btn.dataset.itemId = String(p.id);
          btn.appendChild(giveawayPrizeNode({ type: 'item', itemId: p.id, icon: p.icon, name: p.name, quality: p.quality }));
          btn.addEventListener('click', () => addPrize({ key: `i${p.id}`, itemId: p.id, prize: { type: 'item', itemId: p.id, icon: p.icon, name: p.name, quality: p.quality } }));
          row.appendChild(btn);
          if (catalog.canEditCatalog) {
            const del = document.createElement('button');
            del.type = 'button';
            // Той самий '✕', що біля софтів (.raid-remove-btn); JS-тултіп - список прокручується й обрізав би CSS-тултіп.
            del.className = 'raid-remove-btn giveaway-catalog-remove';
            del.setAttribute('aria-label', 'Прибрати з каталогу');
            del.textContent = '✕';
            bindTooltip(del);
            del.addEventListener('click', async () => {
              if (!(await giveawayConfirm(`Прибрати «${p.name}» з каталогу призів для всіх рейдів?`, 'Прибрати'))) return;
              catalogRequest('DELETE', `/raids/${raidId}/giveaway/catalog/${p.id}`, undefined, del);
            });
            row.appendChild(del);
          }
          list.appendChild(row);
        });
      if (!list.children.length) list.textContent = 'Нічого не знайдено';
    };
    categorySelect.addEventListener('change', renderCatalog);
    search.addEventListener('input', renderCatalog);
    registerCatalogTooltips();
    renderCatalog();

    // Зміна каталогу (офіцери гільдії): відповідь - оновлений каталог.
    const catalogRequest = async (method, path, body, btn) => {
      btn.disabled = true;
      try {
        catalog = await apiCall(method, path, { token: getSessionToken(), body });
        registerCatalogTooltips();
        renderCatalog();
        return true;
      } catch (err) {
        showMessageModal(err.message, 'Каталог призів');
        return false;
      } finally {
        btn.disabled = false;
      }
    };

    // Додати в каталог за WoW ID - лише офіцерам гільдії (рішення сервера).
    const editor = form.querySelector('.giveaway-catalog-editor');
    if (editor && catalog.canEditCatalog) {
      editor.hidden = false;
      const idInput = editor.querySelector('.giveaway-editor-id');
      const catSelect = editor.querySelector('.giveaway-editor-category');
      const result = editor.querySelector('.giveaway-editor-result');
      catSelect.innerHTML = '<option value="">Категорія...</option>';
      catalog.categories.forEach((c) => catSelect.add(new Option(c.label, c.key)));
      editor.querySelector('.giveaway-editor-add').addEventListener('click', async (e) => {
        const id = Number(idInput.value);
        if (!Number.isInteger(id) || id < 1) { idInput.focus(); return; }
        if (!catSelect.value) { catSelect.focus(); return; }
        if (!(await catalogRequest('POST', `/raids/${raidId}/giveaway/catalog`, { itemId: id, category: catSelect.value }, e.currentTarget))) return;
        // Доданий предмет - під кнопкою, з іконкою й підказкою.
        const p = catalog.prizes.find((x) => x.id === id);
        result.innerHTML = '';
        if (p) result.append(giveawayPrizeNode({ type: 'item', itemId: p.id, icon: p.icon, name: p.name, quality: p.quality }), document.createTextNode(' - додано'));
        idInput.value = '';
      });
    }

    const durationSelect = form.querySelector('.giveaway-duration');
    durationSelect.innerHTML = '';
    catalog.roundSeconds.forEach((s) => durationSelect.add(new Option(`${s} с`, String(s))));
    durationSelect.value = String(catalog.roundSeconds[0]);

    // Галочки умов теж переживають перезавантаження (і лишаються після
    // старту - це налаштування офіцера, а не чернетка). За замовчуванням - усі.
    const criteriaKey = `giveawayCriteria:${raidId}`;
    let savedCriteria = {};
    try { savedCriteria = JSON.parse(localStorage.getItem(criteriaKey) || '{}') || {}; } catch { savedCriteria = {}; }
    const saveCriteria = () => {
      const value = Object.fromEntries([...criteriaBox.querySelectorAll('input')].map((i) => [i.dataset.criterion, i.checked]));
      try { localStorage.setItem(criteriaKey, JSON.stringify(value)); } catch { /* без сховища */ }
      scheduleDraftPush();
    };
    const criteriaBox = form.querySelector('.giveaway-criteria');
    criteriaBox.innerHTML = '';
    GIVEAWAY_CRITERIA.forEach((c) => {
      if (!opts.withSofts && GIVEAWAY_SOFT_CRITERIA.has(c.key)) return;
      const label = document.createElement('label');
      label.className = 'raid-filter-checkbox';
      const box = document.createElement('input');
      box.type = 'checkbox';
      // Подія: за замовчуванням - ті самі умови, що в її анонсі (воркер,
      // EVENT_DEFAULT_CRITERIA): запис + гільдія/легіонер.
      const byDefault = opts.isEvent ? GIVEAWAY_EVENT_DEFAULT_CRITERIA.has(c.key) : !GIVEAWAY_CRITERIA_OFF_BY_DEFAULT.has(c.key);
      box.checked = typeof savedCriteria[c.key] === 'boolean' ? savedCriteria[c.key] : byDefault;
      box.addEventListener('change', saveCriteria);
      box.dataset.criterion = c.key;
      label.append(box, document.createTextNode(c.label));
      criteriaBox.appendChild(label);
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!selected.length) { showMessageModal('Обери хоча б один приз', 'Розіграш'); return; }
      const submit = form.querySelector('.giveaway-start-btn');
      submit.disabled = true;
      try {
        const criteria = Object.fromEntries([...criteriaBox.querySelectorAll('input')].map((i) => [i.dataset.criterion, i.checked]));
        const data = await apiCall('POST', `/raids/${raidId}/giveaway`, {
          token: getSessionToken(),
          body: {
            prizes: selected.map((s) => (s.itemId != null
              ? { itemId: s.itemId, count: s.count, hidden: s.hidden }
              : { gold: s.gold, count: 1, hidden: s.hidden })),
            criteria,
            roundSeconds: Number(durationSelect.value)
          }
        });
        selected.length = 0;
        renderSelected();
        try { localStorage.removeItem(dismissKey); } catch { /* немає сховища */ }
        applyState(data);
        bannerEl.scrollIntoView({ behavior: giveawayReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      } catch (err) {
        showMessageModal(err.message, 'Розіграш');
      } finally {
        submit.disabled = false;
      }
    });
    if (!selected.length) loadDraft();
    renderSelected();
  }

  function addPrize(entry) {
    // Золото приходить готовим записом (goldEntry) - щоразу новий приз.
    if (entry.gold != null) {
      selected.push(entry);
      renderSelected();
      return;
    }
    // Кожне додавання предмета - окремий лот (раунд), навіть якщо він уже є;
    // кількість у пачці змінюється полем у рядку.
    selected.push({ ...entry, count: 1, hidden: true });
    renderSelected();
  }

  function renderSelected() {
    saveDraft();
    const box = settingsEl.querySelector('.giveaway-selected');
    if (!box) return;
    box.innerHTML = '';
    if (!selected.length) {
      box.textContent = 'Призи ще не обрано - додай їх зі списку вище.';
      box.classList.add('giveaway-selected--empty');
      return;
    }
    box.classList.remove('giveaway-selected--empty');
    selected.forEach((s, index) => {
      const row = document.createElement('div');
      row.className = 'giveaway-selected-row';
      row.appendChild(giveawayPrizeNode(s.prize));
      // Для предмета - кількість у пачці, для золота - сума.
      const isGold = s.gold != null;
      const max = isGold ? GIVEAWAY_MAX_GOLD : GIVEAWAY_MAX_COUNT;
      const count = document.createElement('input');
      count.type = 'number';
      count.min = '1';
      count.max = String(max);
      count.value = String(isGold ? s.gold : s.count);
      count.className = 'giveaway-count';
      count.setAttribute('aria-label', isGold ? 'Сума золота' : 'Кількість');
      count.addEventListener('change', () => {
        const value = Math.max(1, Math.min(max, Math.floor(Number(count.value)) || 1));
        if (isGold) s.gold = value; else s.count = value;
        count.value = String(value);
        saveDraft();
      });
      const hiddenLabel = document.createElement('label');
      hiddenLabel.className = 'raid-filter-checkbox';
      const hidden = document.createElement('input');
      hidden.type = 'checkbox';
      hidden.checked = s.hidden;
      hidden.addEventListener('change', () => { s.hidden = hidden.checked; saveDraft(); });
      hiddenLabel.append(hidden, document.createTextNode('наосліп'));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'raid-remove-btn';
      remove.setAttribute('aria-label', 'Прибрати приз');
      remove.textContent = '✕';
      bindTooltip(remove);
      remove.addEventListener('click', () => { selected.splice(index, 1); renderSelected(); });
      row.append(count, hiddenLabel, remove);
      box.appendChild(row);
    });
  }

  document.addEventListener('visibilitychange', () => {
    // Анонс: гравець міг щойно вказати GS у профілі в іншій вкладці.
    if (!document.hidden && (state?.giveaway?.status === 'active' || (state?.upcoming && !opts.isOfficer())
      || (state?.giveaway && opts.isRaidCompleted()))) fetchState();
  });

  return {
    // З snapshot сторінки: { id, status, changedAt } останнього розіграшу або null.
    onSnapshot(summary) {
      const known = state?.giveaway;
      if (!summary && !known) { if (!state) applyState({ serverNow: new Date().toISOString(), canManage: false, giveaway: null, me: null }); return; }
      if (summary && (!known || known.id !== summary.id || known.status !== summary.status
        || known.changedAt !== summary.changedAt)) fetchState();
    },
    refresh: fetchState,
    // Анонс "розіграш скоро" для інфо-панелі сторінки: null або { criteria, checks }.
    upcoming: currentUpcoming,
    fillUpcomingList,
    // З snapshot: час останньої зміни чернетки (або null). Змінився -
    // перечитуємо стан (умови й особистий статус гравця).
    onDraftStamp(stamp) {
      if (stamp === draftStamp) return;
      const had = draftStamp;
      draftStamp = stamp;
      if (stamp || had || state?.upcoming) fetchState();
    },
    render,
    // Йде розіграш або крутиться рулетка - сторінку не перезавантажуємо.
    isBusy: () => state?.giveaway?.status === 'active' || Boolean(spinning)
  };
}
