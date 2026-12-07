// Спільні константи/хелпери для raid-manager-archive.js і raid-manager-detail.js.
// Підключати тегом <script> ДО них (без бандлера, як і інші клієнтські скрипти).
//
// Усі <script src="...?v=N"> на raid-manager/account сторінках мають той
// самий ?v=N — при правці будь-якого з цих файлів бампай N в HTML усіх
// сторінок, що його підключають, інакше браузер може закешувати стару
// версію JS поряд зі свіжим HTML (саме так зламалась сторінка рейду раніше).

const API_BASE = 'https://raid-manager-api.wow-nostalgia.workers.dev/api/v1';

const INSTANCE_LABELS = {
  ICC: 'Льодяна Цитадель',
  RS: 'Рубінове Святилище',
  NAXX: 'Наксрамас',
  OS: 'Обсидіанове святилище',
  EOE: 'Око Вічності',
  VOA: 'Склеп Аркавона',
  ULD: 'Ульдуар',
  TOC: 'Випробування хрестоносця',
  ONY: 'Лігво Оніксії',
  XMAS: 'Різдвяна Лудоманія'
};

// Гільдійська подія (не рейд): створює лише адмін, запис - просто "Буду"
// без персонажа й без Discord. Має збігатися з worker/src/instances.js.
const EVENT_INSTANCES = new Set(['XMAS']);
function isEventRaid(raid) {
  return EVENT_INSTANCES.has(raid?.instance);
}

// Рейди з софт-резервами - ЦЛК і РС; решта WotLK (кнопка "Інші" у формі
// створення) - спрощені: без софтів, передачі, бонусів, штрафів і логу.
// Має збігатися з worker/src/instances.js.
const SOFT_INSTANCES = new Set(['ICC', 'RS']);
const OTHER_INSTANCES = ['NAXX', 'OS', 'EOE', 'VOA', 'ULD', 'TOC', 'ONY'];
// Складності кожного рейду (героїк - лише ЦЛК, РС і ВХ). Порядок - як у формі.
const INSTANCE_DIFFICULTIES = {
  ICC: ['25H', '25N', '10H', '10N'],
  RS: ['25H', '25N', '10H', '10N'],
  TOC: ['25H', '25N', '10H', '10N'],
  NAXX: ['25N', '10N'],
  OS: ['25N', '10N'],
  EOE: ['25N', '10N'],
  VOA: ['25N', '10N'],
  ULD: ['25N', '10N'],
  ONY: ['25N', '10N'],
  XMAS: ['25N']
};

function raidHasSofts(raid) {
  return SOFT_INSTANCES.has(raid.instance);
}
const DIFFICULTY_LABELS = { '10N': '10 Звичайний', '10H': '10 Героїчний', '25N': '25 Звичайний', '25H': '25 Героїчний' };

const ICC_BOSSES = [
  'Lord Marrowgar', 'Lady Deathwhisper', 'Gunship Battle', 'Deathbringer Saurfang',
  'Festergut', 'Rotface', 'Professor Putricide', 'Blood Prince Council',
  "Blood-Queen Lana'thel", 'Valithria Dreamwalker', 'Sindragosa', 'The Lich King'
];
const RS_BOSSES = ['Halion'];

function bossesForInstance(instance) {
  return instance === 'RS' ? RS_BOSSES : ICC_BOSSES;
}

function formatWeight(weight) {
  return `х${weight}`;
}

// "1 софт", "2 софти", "5 софтів", "21 софт", "12 софтів" - повні правила
// відмінювання (кількість софтів рейду у вікні видалення буває будь-якою).
function softsWord(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'софт';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'софти';
  return 'софтів';
}

const ITEM_RARITY_CLASS_BY_QUALITY = {
  0: 'raid-rarity--common',
  1: 'raid-rarity--common',
  2: 'raid-rarity--uncommon',
  3: 'raid-rarity--rare',
  4: 'raid-rarity--epic',
  5: 'raid-rarity--epic'
};

let itemIconData = {};

async function loadItemIconData() {
  try {
    const res = await fetchSiteData('/data/item-icons.json');
    itemIconData = await res.json();
  } catch (err) {
    console.error(err);
  }
}

function itemIconUrl(itemId, size = 'small') {
  const icon = itemIconData[itemId]?.icon || 'inv_misc_questionmark';
  return `https://wow.zamimg.com/images/wow/icons/${size}/${icon}.jpg`;
}

function itemRarityClass(itemId) {
  return ITEM_RARITY_CLASS_BY_QUALITY[itemIconData[itemId]?.quality] || 'raid-rarity--rare';
}

function itemTooltipHtml(itemId) {
  const html = itemIconData[itemId]?.tooltip || `<b>#${itemId}</b>`;
  return html.replace(/<div class="whtt-sellprice">[\s\S]*?<\/div>/, '');
}

function apiUrl(path) {
  return `${API_BASE}${path}`;
}

async function apiCall(method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(apiUrl(path), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;
  try { data = await res.json(); } catch { /* без тіла */ }

  if (!res.ok) {
    const message = data?.error || `HTTP ${res.status}`;
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }

  return data;
}


// ---- Шаблони штрафів — спільне для Штрафбату й сторінки рейду ----

// Сумарний мінус до ролу гравця — не більше (так само обмежує воркер).
const MAX_ROLL_PENALTY = 100;
// Сумарний мінус до софту гравця в інстансі Штрафбату.
const MAX_SOFT_PENALTY = 3;

// "−10 до ролу", "−1 до софту" (обидва — через кому; нуль не пишемо).
function formatPenaltyValue(rollPenalty, softPenalty) {
  const parts = [];
  if (rollPenalty > 0) parts.push(`−${rollPenalty} до ролу`);
  if (softPenalty > 0) parts.push(`−${softPenalty} до софту`);
  return parts.join(', ') || '—';
}

function formatTemplateValue(template) {
  return template.penalty_type === 'roll'
    ? formatPenaltyValue(template.value, 0)
    : formatPenaltyValue(0, template.value);
}

// Бос шаблону для показу: загальний шаблон — "Загальний".
function penaltyBossLabel(boss) {
  return boss ? translateBoss(boss) : 'Загальний';
}

// Загальні першими, далі боси в порядку проходження (ЦЛК, потім РС), у
// межах боса — за причиною.
function sortPenaltyTemplates(templates) {
  const order = [...ICC_BOSSES, ...RS_BOSSES];
  const rank = (boss) => (boss ? order.indexOf(boss) + 1 : 0);
  return [...templates].sort((a, b) => rank(a.boss) - rank(b.boss) || a.reason.localeCompare(b.reason, 'uk'));
}

// Дропдаун вибору шаблону з групами за босами. instance — лише загальні й
// боси цього інстансу; null — усі шаблони. Повертає кількість доступних.
function fillPenaltyTemplateSelect(selectEl, templates, instance = null) {
  selectEl.innerHTML = '';
  const bosses = instance ? bossesForInstance(instance) : null;
  const available = sortPenaltyTemplates(templates).filter((t) => !t.boss || !bosses || bosses.includes(t.boss));

  const groups = new Map();
  available.forEach((t) => {
    const label = penaltyBossLabel(t.boss);
    if (!groups.has(label)) {
      const group = document.createElement('optgroup');
      group.label = label;
      groups.set(label, group);
      selectEl.appendChild(group);
    }
    const opt = document.createElement('option');
    opt.value = String(t.id);
    opt.textContent = `${t.reason} (${formatTemplateValue(t)})`;
    groups.get(label).appendChild(opt);
  });
  return available.length;
}

// ---- Чіпи штрафів — вкладка "Штрафи" рейду й картка гравця в Штрафбаті ----

const PENALTY_ADD_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7.75 2a.75.75 0 0 1 .75.75V7h4.25a.75.75 0 0 1 0 1.5H8.5v4.25a.75.75 0 0 1-1.5 0V8.5H2.75a.75.75 0 0 1 0-1.5H7V2.75A.75.75 0 0 1 7.75 2Z"/></svg>';
const PENALTY_REMOVE_ICON = '<svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"/></svg>';

// Сумарний мінус у таблиці: "-20" червоним або "—".
function penaltyTotalCell(value) {
  const td = document.createElement('td');
  td.textContent = value > 0 ? `-${value}` : '—';
  td.className = value > 0 ? 'penalty-value--active' : 'penalty-value--none';
  return td;
}

// Чіп штрафу: "Бос: причина (−5 до ролу)". onRemove — хрестик (офіцер),
// null — лише перегляд.
function buildPenaltyChip(entry, onRemove) {
  const chip = document.createElement('span');
  chip.className = 'penalty-chip';
  const boss = entry.boss ? `${translateBoss(entry.boss)}: ` : '';
  chip.appendChild(document.createTextNode(`${boss}${entry.reason || 'Без причини'} (${formatPenaltyValue(entry.roll_penalty, entry.soft_penalty)})`));

  if (onRemove) {
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'penalty-chip-remove';
    removeBtn.innerHTML = PENALTY_REMOVE_ICON;
    removeBtn.setAttribute('aria-label', 'Зняти штраф');
    bindTooltip(removeBtn);
    removeBtn.addEventListener('click', () => {
      hideBtnTooltip();
      onRemove();
    });
    chip.appendChild(removeBtn);
  }
  return chip;
}

// Кнопка "+" в кінці списку чіпів. disabledLabel — кнопка неактивна, а
// підказка пояснює чому. aria-disabled, а не disabled: на disabled-кнопці
// браузер не дає подій миші, і підказка не з'явилась би.
function buildPenaltyAddButton(onClick, disabledLabel = null) {
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'penalty-add-btn';
  addBtn.innerHTML = PENALTY_ADD_ICON;
  if (disabledLabel) addBtn.setAttribute('aria-disabled', 'true');
  addBtn.setAttribute('aria-label', disabledLabel || 'Додати штраф');
  bindTooltip(addBtn);
  addBtn.addEventListener('click', () => {
    if (disabledLabel) return;
    hideBtnTooltip();
    onClick();
  });
  return addBtn;
}
