const raidTitleHeading = document.getElementById('raidTitleHeading');

function stripDateFromTitle(title) {
  return (title || '').replace(/\s*-\s*\d{2}\.\d{2}\.\d{4}$/, '');
}
const raidSettingsBanner = document.getElementById('raidSettingsBanner');
const copyLinkBtn = document.getElementById('copyLinkBtn');
const copyLinkTooltip = document.getElementById('copyLinkTooltip');
const lockToggleBtn = document.getElementById('lockToggleBtn');
const statusToggleBtn = document.getElementById('statusToggleBtn');

// Primer Octicons (16px) для кнопок офіцерської панелі.
const OCTICON_LOCK = 'M4 4a4 4 0 0 1 8 0v2h.25c.966 0 1.75.784 1.75 1.75v5.5A1.75 1.75 0 0 1 12.25 15h-8.5A1.75 1.75 0 0 1 2 13.25v-5.5C2 6.784 2.784 6 3.75 6H4Zm8.25 3.5h-8.5a.25.25 0 0 0-.25.25v5.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25ZM10.5 6V4a2.5 2.5 0 1 0-5 0v2Z';
const OCTICON_UNLOCK = 'M5.5 4v2h7A1.5 1.5 0 0 1 14 7.5v6a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5v-6A1.5 1.5 0 0 1 3.499 6H4V4a4 4 0 0 1 7.371-2.154.75.75 0 0 1-1.264.808A2.5 2.5 0 0 0 5.5 4Zm-2 3.5v6h9v-6h-9Z';
const OCTICON_CHECK_CIRCLE = 'M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm1.5 0a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm10.28-1.72-4.5 4.5a.75.75 0 0 1-1.06 0l-2-2a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018l1.47 1.47 3.97-3.97a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Z';
const OCTICON_UNDO = 'M1.22 6.28a.749.749 0 0 1 0-1.06l3.5-3.5a.749.749 0 1 1 1.06 1.06L3.561 5h7.188l.001.007L10.749 5c.058 0 .116.007.171.019A4.501 4.501 0 0 1 10.5 14H8.796a.75.75 0 0 1 0-1.5H10.5a3 3 0 1 0 0-6H3.561L5.78 8.72a.749.749 0 1 1-1.06 1.06l-3.5-3.5Z';

function setIconButton(btn, iconPath, label) {
  btn.innerHTML = `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="${iconPath}"/></svg>`;
  btn.append(label);
}
const raidStatus = document.getElementById('raidStatus');
const raidTabs = document.querySelectorAll('.raid-tab');
const raidTabsList = document.querySelector('.raid-tabs');
const loginGate = document.getElementById('loginGate');
const loginGateBtn = document.getElementById('loginGateBtn');
const raidContent = document.getElementById('raidContent');

const softForm = document.getElementById('softForm');
const softPlayerNameInput = document.getElementById('softPlayerName');
const noCharactersHint = document.getElementById('noCharactersHint');
const softCharacterNotice = document.getElementById('softCharacterNotice');
const softBoss = document.getElementById('softBoss');
const softItem = document.getElementById('softItem');
const softItemTrigger = document.getElementById('softItemTrigger');
const softItemList = document.getElementById('softItemList');
const softWeight = document.getElementById('softWeight');
const softWeightToggle = document.getElementById('softWeightToggle');

const officerPanel = document.getElementById('officerPanel');
const benchmarkPanel = document.getElementById('benchmarkPanel');
const hiddenReservesToggle = document.getElementById('hiddenReservesToggle');
const hiddenReservesNotice = document.getElementById('hiddenReservesNotice');
const officerAssignForm = document.getElementById('officerAssignForm');
const assignPlayerNameInput = document.getElementById('assignPlayerName');
const assignPlayerNameClear = document.getElementById('assignPlayerNameClear');
const assignPlayerNameList = document.getElementById('assignPlayerNameList');
const assignBoss = document.getElementById('assignBoss');
const assignItem = document.getElementById('assignItem');
const assignItemTrigger = document.getElementById('assignItemTrigger');
const assignItemList = document.getElementById('assignItemList');
const assignWeight = document.getElementById('assignWeight');
const assignWeightToggle = document.getElementById('assignWeightToggle');
const bonusGrantOpenBtn = document.getElementById('bonusGrantOpenBtn');

const officersTab = document.getElementById('officersTab');
const penaltiesTab = document.getElementById('penaltiesTab');
const officersList = document.getElementById('officersList');
const addOfficerSection = document.getElementById('addOfficerSection');
const addOfficerInput = document.getElementById('addOfficerInput');
const addOfficerList = document.getElementById('addOfficerList');

const playersPane = document.getElementById('playersPane');
const raidPlayersBody = document.getElementById('raidPlayersBody');

const auditPane = document.getElementById('auditPane');
const signupsPane = document.getElementById('signupsPane');
const signupsRoot = document.getElementById('signupsRoot');
const auditListEl = document.getElementById('auditList');

const officersPane = document.getElementById('officersPane');

const settingsTab = document.getElementById('settingsTab');
const settingsPane = document.getElementById('settingsPane');
const prizesTab = document.getElementById('prizesTab');
const prizesPane = document.getElementById('prizesPane');
const settingsForm = document.getElementById('settingsForm');
const settingsTitleInput = document.getElementById('settingsTitleInput');
const settingsDateInput = document.getElementById('settingsDateInput');
const softsOpenNotice = document.getElementById('softsOpenNotice');
const assignOpenNotice = document.getElementById('assignOpenNotice');
const settingsTimeInput = document.getElementById('settingsTimeInput');
const settingsSoftLimitInput = document.getElementById('settingsSoftLimitInput');

const itemsPane = document.getElementById('itemsPane');
const raidItemsList = document.getElementById('raidItemsList');

const potionsPane = document.getElementById('potionsPane');
const potionsAddBtn = document.getElementById('potionsAddBtn');
const potionsClearBtn = document.getElementById('potionsClearBtn');
const potionsCdSetBtn = document.getElementById('potionsCdSetBtn');
const potionsCdClearBtn = document.getElementById('potionsCdClearBtn');
const potionsHideHealTankLabel = document.getElementById('potionsHideHealTankLabel');
const potionsHideHealTankCheckbox = document.getElementById('potionsHideHealTank');
const potionsSoftedOnlyLabel = document.getElementById('potionsSoftedOnlyLabel');
const potionsSoftedOnlyCheckbox = document.getElementById('potionsSoftedOnly');
const potionsBossCount = document.getElementById('potionsBossCount');
const potionsMetaLabel = document.getElementById('potionsMetaLabel');
const potionsContent = document.getElementById('potionsContent');
const potionLogModal = document.getElementById('potionLogModal');
const potionLogModalBackdrop = document.getElementById('potionLogModalBackdrop');
const potionLogSelect = document.getElementById('potionLogSelect');
const potionLogConfirmBtn = document.getElementById('potionLogConfirmBtn');
const potionLogCancelBtn = document.getElementById('potionLogCancelBtn');

const penaltiesPane = document.getElementById('penaltiesPane');
const raidPenaltiesBody = document.getElementById('raidPenaltiesBody');

const itemTooltipEl = document.getElementById('raidItemTooltip');
// Пристрій без наведення (телефон, планшет) - див. обробник підказки предметів.
const NO_HOVER_MEDIA = window.matchMedia('(hover: none)');

const transferModal = document.getElementById('transferModal');
const transferModalBackdrop = document.getElementById('transferModalBackdrop');
const transferModalText = document.getElementById('transferModalText');
const transferToPlayerInput = document.getElementById('transferToPlayerInput');
const transferToPlayerClear = document.getElementById('transferToPlayerClear');
const transferToPlayerList = document.getElementById('transferToPlayerList');
const transferConfirmBtn = document.getElementById('transferConfirmBtn');
const transferCancelModalBtn = document.getElementById('transferCancelModalBtn');
const transferWeightBtn = document.getElementById('transferWeightBtn');
const cancelTransferModal = document.getElementById('cancelTransferModal');
const cancelTransferModalBackdrop = document.getElementById('cancelTransferModalBackdrop');
const cancelTransferModalText = document.getElementById('cancelTransferModalText');
const cancelTransferConfirmBtn = document.getElementById('cancelTransferConfirmBtn');
const cancelTransferCancelBtn = document.getElementById('cancelTransferCancelBtn');
const transferNotice = document.getElementById('transferNotice');
const softPenaltyNotice = document.getElementById('softPenaltyNotice');
const bonusPoolBanner = document.getElementById('bonusPoolBanner');
const penaltyModal = document.getElementById('penaltyModal');
const penaltyModalBackdrop = document.getElementById('penaltyModalBackdrop');
const penaltyModalTitle = document.getElementById('penaltyModalTitle');
const penaltyTemplateSelect = document.getElementById('penaltyTemplateSelect');
const penaltyCountInput = document.getElementById('penaltyCountInput');
const penaltyConfirmBtn = document.getElementById('penaltyConfirmBtn');
const penaltyCancelBtn = document.getElementById('penaltyCancelBtn');
const transferWeightLimitInput = document.getElementById('transferWeightLimitInput');
const settingsAllowMountSoftsInput = document.getElementById('settingsAllowMountSoftsInput');
const settingsAllowMountSoftsLabel = document.getElementById('settingsAllowMountSoftsLabel');
const settingsLkOnlyInput = document.getElementById('settingsLkOnlyInput');
const settingsLkOnlyLabel = document.getElementById('settingsLkOnlyLabel');
const settingsLkOnlyText = document.getElementById('settingsLkOnlyText');
const lkOnlyConfirmModal = document.getElementById('lkOnlyConfirmModal');
const lkOnlyConfirmBackdrop = document.getElementById('lkOnlyConfirmBackdrop');
const lkOnlyConfirmTitle = document.getElementById('lkOnlyConfirmTitle');
const lkOnlyConfirmText = document.getElementById('lkOnlyConfirmText');
const lkOnlyConfirmBtn = document.getElementById('lkOnlyConfirmBtn');
const lkOnlyCancelBtn = document.getElementById('lkOnlyCancelBtn');
const bonusGrantModal = document.getElementById('bonusGrantModal');
const bonusGrantModalBackdrop = document.getElementById('bonusGrantModalBackdrop');
const bonusGrantTableBody = document.getElementById('bonusGrantTableBody');
const bonusGrantSaveBtn = document.getElementById('bonusGrantSaveBtn');
const bonusGrantCancelBtn = document.getElementById('bonusGrantCancelBtn');
const addCharacterModal = document.getElementById('addCharacterModal');
const addCharacterModalBackdrop = document.getElementById('addCharacterModalBackdrop');
const addCharacterForm = document.getElementById('addCharacterForm');
const addCharacterModalTitle = document.getElementById('addCharacterModalTitle');
const addCharacterModalText = document.getElementById('addCharacterModalText');
const addCharacterInput = document.getElementById('addCharacterInput');
const addCharacterConfirmBtn = document.getElementById('addCharacterConfirmBtn');
const addCharacterCancelBtn = document.getElementById('addCharacterCancelBtn');
let currentTooltipItemId = null;

let raidId = null;
let raid = null;
let currentUser = null;
let myCharacters = [];
let raidOfficerIds = new Set();
let raidOfficers = [];
// Персонажі лідера з профілю ("A|B") — сервер віддає лише офіцерам рейду.
let leaderCharacters = null;
let itemsCatalog = {};
let guildMemberNames = new Set();
let guildMemberNamesSorted = [];
let characterOwnerNames = new Map();
let personalAnalyticsNames = new Set();
let personalStatsRecords = [];
let potionBossesByRaidUrl = null;
let reserves = [];
let weightTransfers = [];
let bonusGrants = [];
let penaltiesList = [];
let classColorMap = new Map();
// "ім'я::спек" -> { overallRank, rankDelta } з guild-data.json - для колонки
// "Рейтинг сервера" у табі "Лог" (спек беремо з ростеру конкретного рейду,
// бо той самий персонаж може мати різний ранг для різних спеків).
let guildRankByNameSpec = new Map();
let auditEntries = [];
let potionStatsRaids = null;
let raidRosters = null;
let activeTab = 'players';
let honorBoard = [];
let shardQueueIconsByName = new Map(); // player_name -> Map('shard' | 'blood' -> № у черзі)
let buffQueueByBoss = new Map(); // boss -> [{ playerName, position, buffed, typeLabel, typeIndex }]
let personalStatsPromise = null;
let initialRenderDone = false;

// Реальний день тижня (за Києвом) на момент створення рейду — дні черги
// "Черга на уламки та кров" тепер завжди мають назви днів тижня (без
// перейменування), тому зіставлення напряму за назвою надійне.
function kyivWeekdayLabel(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv', weekday: 'long' }).format(date);
}

// Intl повертає "пʼятниця" з апострофом U+02BC, а не звичайним U+0027 —
// прибираємо будь-які варіанти апострофа перед порівнянням назв днів.
function normalizeWeekday(str) {
  return str.replace(/['’ʼ]/g, '').trim().toLocaleLowerCase('uk');
}

// Розбито на фетч (не залежить від raid, можна пускати паралельно з іншими
// запитами в init()/поллінгу) і apply (потребує дату рейду - викликати,
// тільки коли raid вже завантажений).
async function fetchShardQueueRaw() {
  try {
    const [days, entries] = await Promise.all([
      apiCall('GET', '/shard-queue/days', { token: getSessionToken() }),
      apiCall('GET', '/shard-queue/entries', { token: getSessionToken() })
    ]);
    return { days, entries };
  } catch (err) {
    console.error(err);
    return null;
  }
}

function applyShardQueueRaw(raw) {
  if (!raw) return;
  // Уламки й кров падають лише в ЦЛК - в інших рейдах черга не показується.
  if (raid.instance !== 'ICC') {
    shardQueueIconsByName = new Map();
    return;
  }
  const { days, entries } = raw;
  const weekday = kyivWeekdayLabel(raidStartIso(raid));
  const matchedDay = days.find((d) => d.is_active && weekday && normalizeWeekday(d.label) === normalizeWeekday(weekday));
  if (!matchedDay) return;

  const caps = { shard: 50, blood: 2 };
  // Номер — позиція в таблиці черги на сторінці черги (активні за priority_rank).
  const map = new Map();
  ['shard', 'blood'].forEach((resourceType) => {
    entries
      .filter((e) => e.day_id === matchedDay.id && e.resource_type === resourceType && e.progress < caps[resourceType])
      .sort((a, b) => a.priority_rank - b.priority_rank)
      .forEach((e, index) => {
        if (!map.has(e.player_name)) map.set(e.player_name, new Map());
        map.get(e.player_name).set(resourceType, index + 1);
      });
  });
  shardQueueIconsByName = map;
}

async function loadShardQueueIcons() {
  applyShardQueueRaw(await fetchShardQueueRaw());
}

// "Черга на посилення" для вкладки "Предмети": хто з черги на кожного боса
// (день — див. applyBuffQueueRaw) і під яким номером.
// Номер — позиція в таблиці черги на сторінці черги (Очікує + Посилений,
// за priority_rank), а не серед присутніх у рейді.
async function fetchBuffQueueRaw() {
  try {
    const [days, types, entries] = await Promise.all([
      apiCall('GET', '/buff-queue/days', { token: getSessionToken() }),
      apiCall('GET', '/buff-queue/types', { token: getSessionToken() }),
      apiCall('GET', '/buff-queue/entries', { token: getSessionToken() })
    ]);
    return { days, types, entries };
  } catch (err) {
    console.error(err);
    return null;
  }
}

function applyBuffQueueRaw(raw) {
  if (!raw) return;
  const { days, types, entries } = raw;
  // Одна активна вкладка дня в черзі — вона діє для всіх рейдів, у який би
  // день рейд не створили. Кілька — строго за днем тижня рейду (як в уламків).
  const activeDays = days.filter((d) => d.is_active);
  const weekday = kyivWeekdayLabel(raidStartIso(raid));
  const matchedDay = activeDays.length === 1
    ? activeDays[0]
    : activeDays.find((d) => weekday && normalizeWeekday(d.label) === normalizeWeekday(weekday));

  const map = new Map();
  if (matchedDay) {
    const queues = new Map(); // "бос|тип" -> записи черги
    entries
      .filter((e) => e.day_id === matchedDay.id && e.status !== 'done')
      .forEach((e) => {
        const key = `${e.boss}|${e.buff_type_id}`;
        if (!queues.has(key)) queues.set(key, []);
        queues.get(key).push(e);
      });

    queues.forEach((list) => {
      list.sort((a, b) => a.priority_rank - b.priority_rank);
      list.forEach((e, index) => {
        const typeIndex = types.findIndex((t) => t.id === e.buff_type_id);
        if (typeIndex === -1) return;
        if (!map.has(e.boss)) map.set(e.boss, []);
        map.get(e.boss).push({
          playerName: e.player_name,
          position: index + 1,
          buffed: e.status === 'buffed',
          typeLabel: types[typeIndex].label,
          typeIndex
        });
      });
    });
    // Порядок у рядку боса: посилення як у налаштуваннях черги, далі номер.
    map.forEach((list) => list.sort((a, b) => a.typeIndex - b.typeIndex || a.position - b.position));
  }
  buffQueueByBoss = map;
}

// "Присутні в рейді" для черги посилень: хто софтив у цьому рейді або
// передав свій софт іншому гравцю. У режимі прихованих софтів сервер не
// віддає звичайному гравцю чужих імен — тоді тут лише його персонажі й
// передавачі, тож черговість нічого не розкриває побічно.
function raidPresentNamesLower() {
  const names = new Set();
  reserves.forEach((r) => { if (r.player_name) names.add(r.player_name.toLocaleLowerCase('uk')); });
  weightTransfers.forEach((t) => names.add(t.from_player.toLocaleLowerCase('uk')));
  return names;
}

function setStatus(text, type = 'info') {
  raidStatus.innerHTML = '';
  if (!text) return;

  const chip = document.createElement('span');
  chip.className = `raid-status-chip raid-status-chip--${type}`;
  chip.textContent = text;
  raidStatus.appendChild(chip);
}

function isLeader() {
  return Boolean(currentUser) && currentUser.discordId === raid.leader_discord_id;
}

function isOfficerMode() {
  return Boolean(currentUser) && (isLeader() || raidOfficerIds.has(currentUser.discordId));
}

function isRaidCompleted() {
  return raid.status === 'completed';
}

function canManage(playerName) {
  if (isOfficerMode()) return true;
  if (!currentUser) return false;
  return reserves.some((r) => r.player_name === playerName && r.discord_id === currentUser.discordId);
}

function findItemInfo(itemId, boss) {
  const modes = itemsCatalog[boss]?.[raid.difficulty] || [];
  return modes.find((i) => i.id === itemId);
}

const LICH_KING = 'The Lich King';

// "Тільки Король-ліч": решта босів ЦЛК зникає зі списків і з вкладки
// "Предмети". Спільні предмети (токени тощо) є в луті Ліча, тож їхні софти
// так і лишаються видно в його рядку.
function bossesWithCatalog() {
  const bosses = bossesForInstance(raid.instance).filter((b) => itemsCatalog[b]);
  return raid.lk_only ? bosses.filter((b) => b === LICH_KING) : bosses;
}

function lichKingItemIds() {
  return ((itemsCatalog[LICH_KING] || {})[raid.difficulty] || []).map((item) => item.id);
}

function buildFlatItemList() {
  const flat = [];
  bossesWithCatalog().forEach((boss) => {
    const items = (itemsCatalog[boss] || {})[raid.difficulty] || [];
    items.forEach((item) => flat.push({ ...item, boss }));
  });
  return flat;
}

function renderBanner() {
  raidSettingsBanner.innerHTML = '';
  // Заголовок - теж тут: назву могли змінити в Discord (синхронізація з
  // Raid-Helper) чи інший офіцер, а поллінг перемальовує лише банер. Дата є в
  // чипі банера, тож у заголовку без неї (як після збереження налаштувань).
  raidTitleHeading.textContent = stripDateFromTitle(raid.title);
  document.title = `${raid.title} — Рейд-менеджер`;

  const chips = [
    translateInstance(raid.instance, INSTANCE_LABELS),
    // У події складність технічна - не показуємо.
    isEventRaid(raid) ? null : translateDifficulty(raid.difficulty, DIFFICULTY_LABELS),
    // Спрощені рейди (не ЦЛК/РС) софтів не мають.
    raidHasSofts(raid) ? `Ліміт софтів: ${raid.soft_limit_total}` : null,
    `Лідер: ${raid.leader_display_name || '—'}`,
    `${formatDateKyiv(raidStartIso(raid))} ${kyivTimeKey(raidStartIso(raid))}`
  ].filter(Boolean);

  chips.forEach((text) => {
    const span = document.createElement('span');
    span.className = 'raid-chip';
    span.textContent = text;
    raidSettingsBanner.appendChild(span);
  });

  const isCompleted = raid.status === 'completed';
  raidSettingsBanner.appendChild(raidStatusChip(raid));

  // Іконки - Primer Octicons (lock/unlock, check-circle, undo).
  lockToggleBtn.hidden = !isOfficerMode();
  setIconButton(lockToggleBtn, raid.is_locked ? OCTICON_LOCK : OCTICON_UNLOCK, raid.is_locked ? 'Розблокувати рейд' : 'Заблокувати рейд');
  lockToggleBtn.classList.toggle('compare-btn--danger', Boolean(raid.is_locked));

  statusToggleBtn.hidden = !isOfficerMode();
  setIconButton(statusToggleBtn, isCompleted ? OCTICON_UNDO : OCTICON_CHECK_CIRCLE, isCompleted ? 'Реактивувати рейд' : 'Завершити рейд');

  hiddenReservesToggle.checked = Boolean(raid.hidden_reserves);
  hiddenReservesNotice.hidden = !(raid.hidden_reserves && !isOfficerMode());

  // Налаштування рейду - лідеру; розіграш призів (вкладка "Лудоманія") - офіцерам,
  // а гравцям - лише коли є переможці (картка "Переможці").
  settingsTab.hidden = !isLeader();
  syncPrizesTab();
  settingsForm.hidden = !isLeader();
  raidGiveaway?.render();
  // Штрафи бачать усі (read-only); редагують лише офіцери — див. renderPenaltiesTable.
  penaltiesTab.hidden = false;
  potionsAddBtn.hidden = !isOfficerMode() || Boolean(raid.potion_log_url);
  potionsClearBtn.hidden = !isOfficerMode() || !raid.potion_log_url;
  // document.activeElement-перевірка: після додавання loadRaid() у 10с
  // поллінг renderBanner() викликається постійно, і без цього застереження
  // він затирав би поле, яке лідер саме зараз редагує на вкладці "Налаштування".
  if (document.activeElement !== settingsTitleInput) settingsTitleInput.value = raid.title;
  if (document.activeElement !== settingsDateInput) settingsDateInput.value = kyivDateKey(raidStartIso(raid));
  if (document.activeElement !== settingsTimeInput) {
    settingsTimeInput.value = kyivTimeKey(raidStartIso(raid));
    // Крок 5 хв; але старі рейди мають час створення (14:38) - з кроком 5 хв
    // браузер вважав би його недійсним і не дав би зберегти налаштування.
    settingsTimeInput.step = Number(settingsTimeInput.value.slice(3)) % 5 === 0 ? '300' : '60';
  }
  if (document.activeElement !== settingsSoftLimitInput) settingsSoftLimitInput.value = raid.soft_limit_total;

  // Не заданий ліміт передачі (старі рейди) означає "як ліміт софтів" —
  // показуємо фактичне значення, а не "Заборонено": інакше збереження
  // налаштувань мовчки вимикало б передачі.
  const tl = raid.transfer_weight_limit ?? raid.soft_limit_total;
  if (document.activeElement !== transferWeightLimitInput) {
    transferWeightLimitInput.value = String(Math.min(tl, 3));
  }
  syncTransferLimitOptions();
  settingsAllowMountSoftsLabel.hidden = raid.instance !== 'ICC';
  if (document.activeElement !== settingsAllowMountSoftsInput) {
    settingsAllowMountSoftsInput.checked = Boolean(raid.allow_mount_softs);
  }
  settingsLkOnlyLabel.hidden = raid.instance !== 'ICC';
  settingsLkOnlyText.textContent = `Тільки ${translateBoss(LICH_KING)}`;
  if (document.activeElement !== settingsLkOnlyInput) {
    settingsLkOnlyInput.checked = Boolean(raid.lk_only);
  }

  applySoftFormLockState();
  applyOfficerFormLockState();
  applySettingsFormLockState();
}

const BENCHMARK_CONTENT = {
  ICC: {
    title: "Планка ЦЛК25ХМ (замір на Орку):",
    items: [
      "Для ролу аксесуарів та зброї з ліча на Саурфангу DPS має бути загально 16к+ (60к мінімум в треш або +1к в боса. Окрім фмагів та котів - вони треш не б'ють). Для демона -1к. Для кота +1к.",
      "Менше 13к - софт 1 шмотка (перша з прописаних)"
    ]
  },
  RS: {
    title: "Планка РС25ХМ (замір на генералі):",
    items: [
      "Для ролу аксесуарів на замірі на генералі треба дати 11к+. Для демона, сови, ретріка: 10к. Для кота: 12к.",
      "Недобір дпс на замірі можна перекрити дпс-ом на Халіоні, якщо дати дпс більше планки (цифри по планці div. вище). Остаточне рішення приймає РЛ",
      "Менше 8к - без шмоту, йдете за льодом"
    ]
  }
};

// Офіцер може перемкнутись з офіцерської панелі на інфо-панель гравців і
// назад - кнопка в правому верхньому куті панелі; вибір пам'ятає браузер.
const OFFICER_INFO_VIEW_KEY = 'raidOfficerInfoView';
const PANEL_SWITCH_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5.22 14.78a.75.75 0 0 0 1.06-1.06L4.56 12h8.69a.75.75 0 0 0 0-1.5H4.56l1.72-1.72a.75.75 0 0 0-1.06-1.06l-3 3a.75.75 0 0 0 0 1.06l3 3Zm5.56-6.5a.75.75 0 1 1-1.06-1.06l1.72-1.72H2.75a.75.75 0 0 1 0-1.5h8.69L9.72 2.28a.75.75 0 0 1 1.06-1.06l3 3a.75.75 0 0 1 0 1.06l-3 3Z"/></svg>';

function officerPrefersInfo() {
  try { return localStorage.getItem(OFFICER_INFO_VIEW_KEY) === '1'; } catch { return false; }
}

function panelSwitchButton(label, toInfo, onSwitch) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'raid-icon-btn tooltipped tooltipped--sw raid-panel-switch';
  btn.setAttribute('aria-label', label);
  btn.innerHTML = PANEL_SWITCH_ICON;
  btn.addEventListener('click', () => {
    if (onSwitch) {
      onSwitch();
    } else {
      try { localStorage.setItem(OFFICER_INFO_VIEW_KEY, toInfo ? '1' : '0'); } catch { /* лише до перезавантаження */ }
      officerInfoView = toInfo;
    }
    renderBenchmarkPanel();
  });
  return btn;
}

let officerInfoView = officerPrefersInfo();
// Поки офіцери формують призи, інфо-панель підміняє анонс розіграшу - і для
// гравців, і для офіцерів (замість офіцерської панелі; повернути її можна
// перемикачем, до перезавантаження сторінки).
let officerAnnounceView = true;

function renderGiveawayAnnounce(up, officer) {
  benchmarkPanel.innerHTML = '';
  if (officer) {
    benchmarkPanel.appendChild(panelSwitchButton('Повернути офіцерську панель', false, () => { officerAnnounceView = false; }));
  }
  const title = document.createElement('h2');
  title.className = 'giveaway-announce-title';
  title.insertAdjacentHTML('beforeend', GIVEAWAY_GIFT_ICON);
  // Подія - сама і є розіграшем: умови стоять тут з її створення, ще до призів.
  const event = isEventRaid(raid);
  title.appendChild(document.createTextNode(event ? 'Умови участі в розіграші' : 'Розіграш скоро почнеться'));
  benchmarkPanel.appendChild(title);
  const lead = document.createElement('p');
  lead.className = 'giveaway-upcoming-lead';
  lead.textContent = event
    ? 'Щоб узяти участь у розіграші, виконай умови до його старту:'
    : 'Офіцери вже готують призи. Щоб узяти участь, виконай умови до старту розіграшу:';
  benchmarkPanel.appendChild(lead);
  const ul = document.createElement('ul');
  ul.className = 'giveaway-upcoming-list';
  raidGiveaway.fillUpcomingList(ul, up);
  benchmarkPanel.appendChild(ul);
}

// Яку панель показати праворуч від "Мій софт": гравцям - інфо-панель (якщо
// для рейду є опис), офіцерам - офіцерську або, на їхній вибір, інфо-панель.
function renderBenchmarkPanel() {
  const officer = isOfficerMode();
  const up = raidGiveaway?.upcoming() || null;
  if (up) {
    const showAnnounce = !officer || officerAnnounceView;
    officerPanel.hidden = !officer || showAnnounce;
    officerPanel.querySelector('.raid-panel-switch')?.remove();
    if (officer && !showAnnounce) {
      officerPanel.prepend(panelSwitchButton('Показати анонс розіграшу', true, () => { officerAnnounceView = true; }));
    }
    benchmarkPanel.hidden = !showAnnounce;
    if (showAnnounce) renderGiveawayAnnounce(up, officer);
    return;
  }
  const data = raid.difficulty === '25H' ? BENCHMARK_CONTENT[raid.instance] : null;
  const show = Boolean(data) && (!officer || officerInfoView);
  officerPanel.hidden = !officer || show;
  officerPanel.querySelector('.raid-panel-switch')?.remove();
  if (officer && data && !show) officerPanel.prepend(panelSwitchButton('Показати інфо-панель гравців', true));
  benchmarkPanel.hidden = !show;
  if (!show) return;

  benchmarkPanel.innerHTML = '';
  if (officer) benchmarkPanel.appendChild(panelSwitchButton('Повернути офіцерську панель', false));
  const title = document.createElement('h2');
  title.textContent = data.title;
  benchmarkPanel.appendChild(title);

  const ul = document.createElement('ul');
  ul.className = 'raid-benchmark-list';
  data.items.forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    ul.appendChild(li);
  });
  benchmarkPanel.appendChild(ul);

  const note = document.createElement('p');
  note.className = 'raid-benchmark-note';
  note.textContent = 'З детальними правилами наших рейдів можна ознайомитись ';
  const link = document.createElement('a');
  link.href = '../../index.html#rules25hero';
  link.textContent = 'тут';
  note.appendChild(link);
  note.appendChild(document.createTextNode('. Зі штрафною політикою можна ознайомитись '));
  const penaltiesLink = document.createElement('a');
  penaltiesLink.href = '../penalty-battalion/#templates';
  penaltiesLink.textContent = 'тут';
  note.appendChild(penaltiesLink);
  note.appendChild(document.createTextNode('.'));
  benchmarkPanel.appendChild(note);
}

function myCharNames() {
  return myCharacters.map((c) => c.characterName);
}

// Мій персонаж, на якого в рейді вже є софти (свої чи призначені офіцером).
// Ім'я повертаємо з профілю, щоб воно збігалось зі значенням у списку.
function getMySoftedCharacter() {
  const key = (name) => name.toLocaleLowerCase('uk');
  const softed = new Set(reserves.filter((r) => r.player_name).map((r) => key(r.player_name)));
  return myCharNames().find((name) => softed.has(key(name))) || null;
}

function getMyTransfer() {
  const names = myCharNames();
  return weightTransfers.find((t) => names.includes(t.from_player)) || null;
}

function getMyReceivedTransfer() {
  const names = myCharNames();
  return weightTransfers.find((t) => names.includes(t.to_player)) || null;
}

function getMyBonusGrant() {
  const names = myCharNames();
  return bonusGrants.find((g) => names.includes(g.player_name)) || null;
}

// "1 бонусний софт", "3 бонусні софти", "5 бонусних софтів".
function bonusSoftsWord(count) {
  const adjective = count === 1 ? 'бонусний' : count >= 2 && count <= 4 ? 'бонусні' : 'бонусних';
  return `${adjective} ${softsWord(count)}`;
}

// ---- Звукові сповіщення ----
//
// Браузери не дають відтворити звук, поки в документі не було жесту
// користувача, і окремого дозволу на це не існує (Chrome свідомо не робить
// autoplay permission). Тому розблоковуємо аудіо першим будь-яким кліком
// чи натисканням клавіші на сторінці - далі звук грає навіть у фоновій
// вкладці. Якщо людина не клікнула жодного разу, play() тихо відхиляється.
const NOTIFICATION_SOUNDS = {
  transfer: '/sounds/transfer-received.mp3',
  bonusGrant: '/sounds/bonus-grant.mp3'
};

let soundUnlocked = false;
const soundCache = new Map();

function unlockSounds() {
  soundUnlocked = true;
  document.removeEventListener('click', unlockSounds);
  document.removeEventListener('keydown', unlockSounds);
}
document.addEventListener('click', unlockSounds);
document.addEventListener('keydown', unlockSounds);

function playNotificationSound(kind) {
  if (!soundUnlocked || !currentUser?.soundNotifications) return;

  const src = NOTIFICATION_SOUNDS[kind];
  if (!src) return;

  if (!soundCache.has(kind)) soundCache.set(kind, new Audio(src));
  const audio = soundCache.get(kind);

  // Гучність із профілю (0-100). Виставляємо щоразу, бо currentUser може
  // оновитись між сигналами.
  audio.volume = Math.min(100, Math.max(0, currentUser.soundVolume ?? 50)) / 100;
  // Той самий елемент може ще грати з попереднього разу - перемотуємо.
  audio.currentTime = 0;
  // Відсутній файл або блокування автоплею не мають ламати сторінку.
  audio.play().catch(() => {});
}

// Стан на момент попереднього тіку поллінгу: звук має лунати на ПОЯВУ
// нового бонусу, а не на його наявність, інакше сигнал повторювався б
// кожні 10 секунд, поки передача активна. Ключ - created_at, щоб повторна
// передача від того самого гравця теж рахувалась новою подією (id у цих
// таблиць нема, ключ складений).
// Для гранту офіцера окремо пам'ятаємо кількість: її збільшення - теж нова
// подія (created_at при зміні кількості не змінюється), а зменшення - ні.
let lastTransferKey = null;
let lastBonusGrantKey = null;
let lastBonusGrantAmount = 0;

function transferKey() {
  const t = getMyReceivedTransfer();
  return t ? `${t.from_player}::${t.created_at}` : null;
}

function bonusGrantKey() {
  const g = getMyBonusGrant();
  return g ? `${g.player_name}::${g.created_at}` : null;
}

function bonusGrantAmount() {
  return getMyBonusGrant()?.amount ?? 0;
}

function syncNotificationState() {
  lastTransferKey = transferKey();
  lastBonusGrantKey = bonusGrantKey();
  lastBonusGrantAmount = bonusGrantAmount();
}

function checkNotifications() {
  const transfer = transferKey();
  const bonusGrant = bonusGrantKey();
  const bonusAmount = bonusGrantAmount();

  if (transfer !== null && transfer !== lastTransferKey) playNotificationSound('transfer');
  if (bonusGrant !== null && (bonusGrant !== lastBonusGrantKey || bonusAmount > lastBonusGrantAmount)) {
    playNotificationSound('bonusGrant');
  }

  lastTransferKey = transfer;
  lastBonusGrantKey = bonusGrant;
  lastBonusGrantAmount = bonusAmount;
}

// Софти (свої, офіцерські, передача, бонуси) відкриваються в час початку
// рейду - ту саму перевірку робить воркер (requireRaidStarted). Поллінг
// перемальовує форми кожні 10с, тож у час початку вони відкриються самі.
function isBeforeRaidStart() {
  return Boolean(raid.starts_at) && Date.now() < Date.parse(raid.starts_at);
}

// Таймер на сам час початку - щоб форми відкрились рівно тоді, а не з
// наступним поллінгом (до 20с). Перепланування при кожному виклику
// враховує перенесення рейду лідером.
let softsOpenTimer = null;
function scheduleSoftsOpen() {
  clearTimeout(softsOpenTimer);
  if (!isBeforeRaidStart()) return;
  const delay = Date.parse(raid.starts_at) - Date.now() + 500;
  if (delay > 2 ** 31 - 1) return; // >24 днів - setTimeout не вміє; відкриє поллінг
  softsOpenTimer = setTimeout(() => {
    renderBanner(); // "Запланований" -> "Активний"
    applySoftFormLockState();
    applyOfficerFormLockState();
  }, delay);
}

// Поки софти не відкрились (рейд ще не почався), вкладки "Гравці" й
// "Предмети" порожні - ховаємо їх (CSS .raid-content--softs-closed), а
// відкритою лишається "Попередній запис". Із відкриттям софтів (таймер
// scheduleSoftsOpen / поллінг) вкладки з'являються, поточна не змінюється.
function syncSoftTabsVisibility() {
  const closed = raidHasSofts(raid) && isBeforeRaidStart() && !isRaidCompleted();
  if (raidContent.classList.contains('raid-content--softs-closed') === closed) return;
  raidContent.classList.toggle('raid-content--softs-closed', closed);
  if (closed && (activeTab === 'players' || activeTab === 'items')) setActiveTab('signups');
  else syncTabs(raidTabsList);
}

function softsOpenText() {
  const start = raidStartIso(raid);
  const [, m, d] = kyivDateKey(start).split('-');
  return `🕒 Софти відкриються ${d}.${m} о ${kyivTimeKey(start)}`;
}

// Лок блокує самософт лише для звичайних гравців — офіцери/лідер обходять
// лок на бекенді (reserves.js). Завершення рейду (isRaidCompleted) блокує
// форму для всіх без винятку, включно з лідером/офіцерами.
function applySoftFormLockState() {
  const myTransfer = getMyTransfer();
  const beforeStart = isBeforeRaidStart();
  scheduleSoftsOpen();
  syncSoftTabsVisibility();
  softsOpenNotice.hidden = !beforeStart || isRaidCompleted();
  if (beforeStart) softsOpenNotice.textContent = softsOpenText();
  const locked = isRaidCompleted() || beforeStart || (raid.is_locked && !isOfficerMode()) || Boolean(myTransfer);
  const softPlayerName = softPlayerNameInput.value.trim();

  // Один акаунт софтить у рейді лише одним персонажем (те саме перевіряє
  // worker). Список лишається активним — щоб можна було повернутись на
  // персонажа з софтами.
  const softedCharacter = getMySoftedCharacter();
  const otherCharacterSofted = Boolean(softedCharacter) && softedCharacter !== softPlayerName;
  softCharacterNotice.hidden = !otherCharacterSofted || locked;
  softCharacterNotice.textContent = otherCharacterSofted
    ? `⚠️ У цьому рейді ти вже софтиш персонажем ${softedCharacter}. Щоб софтити іншим — спершу видали всі софти ${softedCharacter}.`
    : '';
  const formLocked = locked || otherCharacterSofted;

  // Без персонажів список лишається активним: у ньому пункт "Додати персонажа".
  softPlayerNameInput.disabled = locked;
  softBoss.disabled = formLocked;
  softItemTrigger.disabled = formLocked;
  softForm.querySelector('button[type="submit"]').disabled = formLocked;

  applyWeightLimit(softWeightToggle, softWeight, formLocked, remainingWeightFor(softPlayerName));
  renderSoftPenaltyNotice(softPlayerName);

  const transfersEnabled = (raid.transfer_weight_limit ?? 0) !== 0;
  const myReceived = getMyReceivedTransfer();
  const myBonusGrant = getMyBonusGrant();
  const canShowTransferBtn = currentUser && transfersEnabled && !isRaidCompleted() && !beforeStart && !myTransfer && !myReceived && !myBonusGrant && myCharNames().length > 0;
  transferWeightBtn.hidden = !canShowTransferBtn;

  if (myTransfer) {
    transferNotice.hidden = false;
    transferNotice.textContent = `Софти передано гравцю ${myTransfer.to_player}. Додавати власні софти неможливо. `;
    if (!isRaidCompleted()) {
      const cancelLink = document.createElement('button');
      cancelLink.type = 'button';
      cancelLink.className = 'raid-transfer-cancel-link';
      cancelLink.textContent = 'Скасувати';
      cancelLink.addEventListener('click', () => deleteTransfer(myTransfer.from_player));
      transferNotice.appendChild(cancelLink);
    }
  } else if (myReceived || myBonusGrant) {
    // Передача й грант офіцера можуть бути в гравця одночасно - згадуємо обидва.
    const amount = myBonusGrant?.amount ?? 1;
    const grantText = amount === 1 ? 'бонусний софт' : `${amount} ${bonusSoftsWord(amount)}`;
    transferNotice.hidden = false;
    if (myReceived && myBonusGrant) {
      transferNotice.textContent = `Ти отримав софт від ${myReceived.from_player}, а офіцер призначив тобі ${grantText}. Розподіли їх на вкладці «Предмети».`;
    } else if (myReceived) {
      transferNotice.textContent = `Ти отримав софт від ${myReceived.from_player}. Розподіли його на вкладці «Предмети».`;
    } else {
      transferNotice.textContent = amount === 1
        ? 'Тобі призначено бонусний софт офіцером. Розподіли його на вкладці «Предмети».'
        : `Тобі призначено ${grantText} офіцером. Розподіли їх на вкладці «Предмети».`;
    }
  } else {
    transferNotice.hidden = true;
  }
}

// Офіцерська панель і налаштування рейду — завершення блокує їх для всіх,
// на відміну від is_locked (той обходять офіцери/лідер).
function applyOfficerFormLockState() {
  const beforeStart = isBeforeRaidStart();
  assignOpenNotice.hidden = !beforeStart || isRaidCompleted();
  if (beforeStart) assignOpenNotice.textContent = softsOpenText();
  // "Приховати софти" можна вмикати й до початку - це не софт.
  hiddenReservesToggle.disabled = isRaidCompleted();
  const locked = isRaidCompleted() || beforeStart;

  assignPlayerNameInput.disabled = locked;
  assignPlayerNameClear.disabled = locked;
  assignBoss.disabled = locked;
  assignItemTrigger.disabled = locked;
  officerAssignForm.querySelector('button[type="submit"]').disabled = locked;
  bonusGrantOpenBtn.disabled = locked;

  applyWeightLimit(assignWeightToggle, assignWeight, locked, remainingWeightFor(assignPlayerNameInput.value.trim()));
}

function applySettingsFormLockState() {
  const locked = isRaidCompleted();

  settingsTitleInput.disabled = locked;
  settingsDateInput.disabled = locked;
  settingsTimeInput.disabled = locked;
  settingsSoftLimitInput.disabled = locked;
  transferWeightLimitInput.disabled = locked;
  settingsAllowMountSoftsInput.disabled = locked;
  settingsLkOnlyInput.disabled = locked;
  settingsForm.querySelector('button[type="submit"]').disabled = locked;
}

// Скільки ваги гравець уже витратив на софти в цьому рейді (бонусна вага з
// передач/грантів рахується окремим пулом і сюди не входить).
function usedWeightForPlayer(playerName) {
  if (!playerName) return 0;
  return reserves
    .filter((r) => r.player_name === playerName)
    .reduce((sum, r) => sum + (r.weight || 0), 0);
}

// Пояснення під формою: без нього гравець бачив би просто неактивну кнопку
// х3 і не розумів чому.
function renderSoftPenaltyNotice(playerName) {
  const penalty = softPenaltyFor(playerName);

  if (!penalty) {
    softPenaltyNotice.hidden = true;
    softPenaltyNotice.textContent = '';
    return;
  }

  // Лише штрафи до софту — штрафи до ролу на кількість софтів не впливають.
  const reason = penaltiesList.find((p) => p.player_name === playerName)?.soft_reason;
  const limit = softLimitFor(playerName);
  softPenaltyNotice.hidden = false;
  softPenaltyNotice.textContent = `Штраф -${penalty}: тобі доступно ${limit} ${softsWord(limit)} замість ${raid.soft_limit_total}.`
    + (reason ? ` Причина: ${reason}` : '');
}

function softPenaltyFor(playerName) {
  if (!playerName) return 0;
  return penaltiesList.find((p) => p.player_name === playerName)?.soft_penalty ?? 0;
}

// Персональний ліміт: штраф зменшує саме доступну вагу, тому кнопки ваги
// гаснуть одразу після вибору імені, ще до спроби засофтити. Ту саму
// формулу дублює сервер (reserves.js) - він лишається джерелом істини.
function softLimitFor(playerName) {
  return Math.max(0, raid.soft_limit_total - softPenaltyFor(playerName));
}

// Скільки софтів дає передача: не більше за ліміт передачі, ліміт софтів
// рейду і власний ліміт донора зі штрафом. Дублює getTransferBonus з
// worker/src/db.js — сервер лишається джерелом істини.
// Ліміт передачі не може бути більшим за ліміт софтів: зайві варіанти
// вимикаємо, а вибраний — опускаємо до ліміту софтів.
function syncTransferLimitOptions() {
  const softLimit = Number(settingsSoftLimitInput.value) || raid.soft_limit_total;
  [...transferWeightLimitInput.options].forEach((opt) => {
    opt.disabled = Number(opt.value) > softLimit;
  });
  if (Number(transferWeightLimitInput.value) > softLimit) {
    transferWeightLimitInput.value = String(Math.min(softLimit, 3));
  }
}

function transferBonusFor(fromPlayer) {
  const base = Math.min(raid.transfer_weight_limit ?? raid.soft_limit_total, raid.soft_limit_total);
  return Math.max(0, Math.min(base, softLimitFor(fromPlayer)));
}

function remainingWeightFor(playerName) {
  return Math.max(0, softLimitFor(playerName) - usedWeightForPlayer(playerName));
}

// Кнопки x2/x3 вимикаємо, якщо вони одразу перевищать залишок ваги гравця
// (soft_limit_total мінус уже витрачене на інші софти/маунти — спільний пул).
function applyWeightLimit(toggleEl, hiddenInput, locked, maxWeight) {
  const buttons = [...toggleEl.querySelectorAll('.raid-weight-toggle-btn')];
  buttons.forEach((btn) => {
    btn.disabled = locked || Number(btn.dataset.weight) > maxWeight;
  });

  if (Number(hiddenInput.value) > maxWeight) {
    const fallbackBtn = buttons.filter((b) => !b.disabled).at(-1) || buttons[0];
    hiddenInput.value = fallbackBtn.dataset.weight;
    buttons.forEach((b) => b.classList.toggle('raid-weight-toggle-btn--active', b === fallbackBtn));
  }
}

function setGuildMemberNamesSorted(players) {
  guildMemberNamesSorted = players.map((p) => p.name).sort((a, b) => a.localeCompare(b, 'uk'));
}

// Той самий патерн, що в personal-analytics.js: підказки гільдії, але вільний
// текст лишається доступним (легіонера можна вписати вручну, він не в списку).
function setupNameAutocomplete(inputEl, listEl, getNames = () => guildMemberNamesSorted) {
  function closeList() {
    listEl.classList.remove('is-open');
    listEl.innerHTML = '';
  }

  function openList() {
    const query = inputEl.value.trim().toLocaleLowerCase('uk');
    const names = getNames();
    const matches = query
      ? names.filter((name) => name.toLocaleLowerCase('uk').includes(query))
      : names;

    listEl.innerHTML = '';

    if (!matches.length) {
      const empty = document.createElement('div');
      empty.className = 'raid-autocomplete-empty';
      empty.textContent = 'Гравця гільдії не знайдено — можна вписати легіонера вручну';
      listEl.appendChild(empty);
    } else {
      matches.forEach((name) => {
        const item = document.createElement('div');
        item.className = 'raid-autocomplete-item';
        item.appendChild(createPlayerBadge(name));
        item.appendChild(document.createTextNode(name));
        item.addEventListener('mousedown', (event) => {
          event.preventDefault();
          inputEl.value = name;
          closeList();
        });
        listEl.appendChild(item);
      });
    }

    listEl.classList.add('is-open');
  }

  inputEl.addEventListener('input', openList);
  inputEl.addEventListener('focus', openList);
  inputEl.addEventListener('blur', () => setTimeout(closeList, 100));
  inputEl.addEventListener('keydown', (event) => {
    // Відкритий список закриваємо першим Escape, не чіпаючи модалку
    // (preventDefault скасовує закриття <dialog> цим натисканням).
    if (event.key === 'Escape' && listEl.classList.contains('is-open')) {
      event.preventDefault();
      closeList();
    }
  });
}

// Автокомпліт пошуку зареєстрованих (раніше залогінених) користувачів —
// для "додати офіцера". Б'є в /auth/users?q= — порожній запит повертає
// весь список (як готовий дропдаун), типобраний текст лише звужує його.
function setupUserSearchAutocomplete(inputEl, listEl, onPick) {
  let debounceTimer = null;

  function closeList() {
    listEl.classList.remove('is-open');
    listEl.innerHTML = '';
  }

  async function search() {
    const query = inputEl.value.trim();

    let users;
    try {
      users = await apiCall('GET', `/auth/users?q=${encodeURIComponent(query)}`, { token: getSessionToken() });
    } catch (err) {
      console.error(err);
      return;
    }

    listEl.innerHTML = '';

    if (!users.length) {
      const empty = document.createElement('div');
      empty.className = 'raid-autocomplete-empty';
      empty.textContent = 'Нікого не знайдено — людина має хоч раз увійти через Discord на сайті';
      listEl.appendChild(empty);
    } else {
      users.forEach((user) => {
        const item = document.createElement('div');
        item.className = 'raid-autocomplete-item';
        item.textContent = user.username;
        item.addEventListener('mousedown', (event) => {
          event.preventDefault();
          inputEl.value = '';
          closeList();
          onPick(user);
        });
        listEl.appendChild(item);
      });
    }

    listEl.classList.add('is-open');
  }

  inputEl.addEventListener('focus', search);
  inputEl.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(search, 250);
  });
  inputEl.addEventListener('blur', () => setTimeout(closeList, 100));
  inputEl.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeList();
  });
}

// Таб "Поти" - найпростіший референс на лог зі "Статистика Potion":
// у raids зберігається лише raidUrl обраного логу, самі дані потів
// (гравці/лічильники) ніде не дублюються в БД, а фетчаться напряму з
// data/potion-stats.json, як і на самій сторінці Статистики.
// isSafeUrl/getPlayerSpecIcon/getPlayerClassColor/getPotionRowClass/
// formatPotionLogLabel - спільні з potion-stats.js, див. potion-shared.js.

async function ensurePotionStatsLoaded() {
  if (potionStatsRaids) return potionStatsRaids;
  const res = await fetchSiteData('/data/potion-stats.json');
  potionStatsRaids = filterAndSortPotionRaids(await res.json());
  return potionStatsRaids;
}

async function ensureRaidRostersLoaded() {
  if (raidRosters) return raidRosters;
  const res = await fetchSiteData('/data/raid-rosters.json');
  raidRosters = buildRosterMap(await res.json());
  return raidRosters;
}

// personal-stats.json важить ~3.4 МБ (усі per-boss пули DPS усіх рейдів) —
// на цій сторінці з нього реально треба лише список імен (personalAnalyticsNames,
// чи робити ім'я гравця посиланням) і, окремо, підрахунок босів для вкладки
// "Поти" (getPotionBossMap). Замість блокувати початковий рендер сторінки
// цим файлом - вантажимо його у фоні (мемоізовано) і доре-рендерюємо
// таблиці, коли він прийде; вкладка "Поти" чекає той самий проміс явно.
function ensurePersonalStatsLoaded() {
  if (!personalStatsPromise) {
    personalStatsPromise = fetchSiteData('/data/personal-stats.json')
      .then((res) => res.json())
      .then((personalStats) => {
        personalStatsRecords = personalStats;
        for (const record of personalStats) {
          for (const player of record.players || []) {
            personalAnalyticsNames.add(player.name);
          }
        }
        return personalStats;
      })
      .catch((err) => {
        console.error(err);
        return [];
      })
      .then((personalStats) => {
        if (initialRenderDone) {
          renderPlayersTable();
          renderItemsTable();
        }
        return personalStats;
      });
  }
  return personalStatsPromise;
}

function findRosterEntry(raidUrl) {
  return raidRosters?.get(raidUrl) || null;
}

function findPotionLogEntry(raidUrl) {
  if (!raidUrl || !potionStatsRaids) return null;
  return potionStatsRaids.find((r) => r.raidUrl === raidUrl || (r.mergedFrom || []).includes(raidUrl)) || null;
}

// Той самий підрахунок босів логу й та сама планка "потів/бос", що на
// сторінці Статистика Potion (scripts/potion-stats.js) - лише джерело
// даних тут вже завантажене раніше в init() як personalStatsRecords.
function getPotionBossMap() {
  if (!potionBossesByRaidUrl) potionBossesByRaidUrl = buildBossCountMap(personalStatsRecords);
  return potionBossesByRaidUrl;
}

function getPotionBossCount(statsRaid) {
  return countRaidBosses(getPotionBossMap(), statsRaid);
}

// КД рейду (профіль -> "Мої персонажі"): офіцер на вкладці "Лог" ставить/
// знімає його обраним гравцям. Ключ рахуємо так само, як воркер (ICC/RS +
// розмір; нормал і героїк мають спільний КД) - тут лише для підпису.
const RAID_COOLDOWN_LABELS = { icc10: 'КД ЦЛК 10', icc25: 'КД ЦЛК 25', rs10: 'КД РС 10', rs25: 'КД РС 25' };
const cdSelectedNames = new Set();

function raidCooldownLabel() {
  const key = `${String(raid.instance || '').toLowerCase()}${String(raid.difficulty || '').slice(0, 2)}`;
  return RAID_COOLDOWN_LABELS[key] || null;
}

function pruneCdSelection(visibleNames) {
  const visible = new Set(visibleNames);
  [...cdSelectedNames].forEach((name) => { if (!visible.has(name)) cdSelectedNames.delete(name); });
}

function updateCooldownButtons(headerCheckbox, rowCheckboxes) {
  const count = cdSelectedNames.size;
  potionsCdSetBtn.disabled = !count;
  potionsCdClearBtn.disabled = !count;
  if (!headerCheckbox) return;
  headerCheckbox.checked = count > 0 && count === rowCheckboxes.length;
  headerCheckbox.indeterminate = count > 0 && count < rowCheckboxes.length;
}

// Остання колонка "КД <рейд>" (лише офіцеру): чи вже стоїть КД цього рейду.
// Ключ кешу - ім'я в нижньому регістрі (воркер звіряє без регістру);
// значення true/false, відсутній ключ після завантаження - персонажа немає
// в жодному профілі. Кеш живе, доки відкрита сторінка; після "Проставити/
// Зняти КД" оновлюємо його з відповіді воркера.
const CHECK_ICON_SVG = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>';
const logCdStatus = new Map();
// Імена (нижній регістр), для яких статус уже запитано: список росте (новий
// софт, потім лог) - довантажуємо лише нові.
const logCdStatusRequested = new Set();
const logCdStatusCells = new Map();

function raidCooldownKey() {
  return `${String(raid.instance || '').toLowerCase()}${String(raid.difficulty || '').slice(0, 2)}`;
}

function paintCdStatusCell(td, name) {
  td.innerHTML = '';
  const key = name.toLocaleLowerCase('uk');
  if (!logCdStatusRequested.has(key)) return;
  if (!logCdStatus.has(key)) {
    // Порожньо, але з підказкою: span на всю клітинку, свіжий на кожен
    // перемальовок - щоб bindTooltip не накопичував обробники.
    const missing = document.createElement('span');
    missing.className = 'raid-potion-cd-missing';
    missing.setAttribute('aria-label', 'Немає на сайті');
    bindTooltip(missing);
    td.appendChild(missing);
    return;
  }
  if (logCdStatus.get(key)) td.innerHTML = CHECK_ICON_SVG;
  else td.textContent = '—';
}

function repaintCdStatusCells() {
  logCdStatusCells.forEach((td, name) => paintCdStatusCell(td, name));
}

async function loadLogCdStatus(names) {
  const fresh = [...new Set(names)].filter((n) => !logCdStatusRequested.has(n.toLocaleLowerCase('uk')));
  if (!fresh.length) return;
  const cdKey = raidCooldownKey();
  try {
    for (let i = 0; i < fresh.length; i += 40) {
      const chunk = fresh.slice(i, i + 40);
      const params = new URLSearchParams({ names: chunk.join(','), raidId });
      const data = await apiCall('GET', `/characters/cooldowns?${params}`, { token: getSessionToken() });
      Object.entries(data).forEach(([name, cds]) => logCdStatus.set(name.toLocaleLowerCase('uk'), Boolean(cds[cdKey])));
      chunk.forEach((n) => logCdStatusRequested.add(n.toLocaleLowerCase('uk')));
    }
    repaintCdStatusCells();
  } catch (err) {
    console.error(err);
  }
}

async function applyRaidCooldowns(value) {
  const characters = [...cdSelectedNames];
  if (!characters.length) return;
  const label = raidCooldownLabel();
  potionsCdSetBtn.disabled = true;
  potionsCdClearBtn.disabled = true;
  try {
    const result = await apiCall('POST', `/raids/${raidId}/cooldowns`, {
      token: getSessionToken(),
      body: { characters, value }
    });
    result.updated.forEach((name) => logCdStatus.set(name.toLocaleLowerCase('uk'), value));
    repaintCdStatusCells();
    const lines = [`${value ? 'Проставлено' : 'Знято'} ${label}: ${result.updated.length} персонажам.`];
    if (result.missing.length) lines.push(`Немає на сайті: ${result.missing.join(', ')}.`);
    showMessageModal(lines.join(' '), label);
  } catch (err) {
    showMessageModal(err.message);
  } finally {
    const hasSelection = cdSelectedNames.size > 0;
    potionsCdSetBtn.disabled = !hasSelection;
    potionsCdClearBtn.disabled = !hasSelection;
  }
}

function renderPotionLogTable(statsRaid) {
  const bossCount = statsRaid ? getPotionBossCount(statsRaid) : 0;
  // Чекбокси й кнопки КД - лише офіцерам і лише для рейдів, де КД відстежується.
  // Без логу - для тих, хто софтив чи передавав софт: КД можна проставити
  // одразу після рейду, ще до вибору логу.
  const cooldownLabel = raidCooldownLabel();
  const softers = statsRaid ? null : [...getPlayersWithSoftsSet()].sort((a, b) => a.localeCompare(b, 'uk'));
  const cdMode = isOfficerMode() && Boolean(cooldownLabel) && (Boolean(statsRaid) || softers.length > 0);
  // Вибір переживає перерендер (поллінг сторінки кожні 20 с), але гравці, яких
  // зараз не видно (фільтр, інший лог), з нього випадають - щоб не проставити
  // їм КД наосліп (pruneCdSelection у кожній таблиці).
  if (!cdMode) cdSelectedNames.clear();
  potionsCdSetBtn.hidden = !cdMode;
  potionsCdClearBtn.hidden = !cdMode;
  if (cdMode) {
    potionsCdSetBtn.setAttribute('aria-label', `Проставити ${cooldownLabel} обраним гравцям`);
    potionsCdClearBtn.setAttribute('aria-label', `Зняти ${cooldownLabel} обраним гравцям`);
  }
  updateCooldownButtons(null, []);

  potionsBossCount.hidden = !bossCount;
  if (bossCount) potionsBossCount.textContent = `Босів: ${bossCount}`;

  potionsMetaLabel.hidden = !statsRaid;
  if (statsRaid) {
    potionsMetaLabel.textContent = `UwU-Log від ${statsRaid.date || 'Невідома дата'}`;
    potionsMetaLabel.href = isSafeUrl(statsRaid.raidUrl) ? statsRaid.raidUrl : '#';
  }
  potionsSoftedOnlyLabel.hidden = !statsRaid;
  potionsHideHealTankLabel.hidden = !statsRaid;
  potionsContent.innerHTML = '';

  if (!statsRaid) {
    const empty = document.createElement('p');
    empty.className = 'raid-potion-empty';
    empty.textContent = raid.potion_log_url
      ? 'Обраний лог не знайдено у Статистиці Potion.'
      : 'Лог ще не обрано.';
    if (cdMode) empty.textContent += ' Нижче - ті, хто софтив або передавав софт: їм уже можна проставити КД.';
    potionsContent.appendChild(empty);
    if (cdMode) renderSoftersCooldownTable(softers, cooldownLabel);
    return;
  }

  const wrap = document.createElement('div');
  wrap.className = 'ranking-table-wrap';
  const table = document.createElement('table');
  table.className = 'raid-table';
  table.innerHTML = "<thead><tr><th>Ім'я</th><th><abbr class=\"table-header-icon\" aria-label=\"Рейтинг сервера\">" + RANK_HEADER_ICON_SVG + "</abbr></th><th>Всього</th><th>Potion of Speed</th><th>Potion of Wild Magic</th><th>Insane Strength Potion</th></tr></thead>";
  // .tooltipped::after тут обрізається (той самий клипаючий-контейнер
  // патерн, що й .raid-tables-grid .ranking-table-wrap - див. ui-consistency
  // SKILL.md) - тому JS-тултіп, не CSS-клас.
  applyAutoTooltip(table.querySelector('.table-header-icon'));
  const tbody = document.createElement('tbody');

  // Офіцер: перша колонка - чекбокси для "Проставити/Зняти КД"; чекбокс у
  // заголовку обирає/знімає всі видимі рядки.
  let headerCheckbox = null;
  const rowCheckboxes = [];
  if (cdMode) {
    const th = document.createElement('th');
    th.className = 'raid-potion-cd-cell';
    headerCheckbox = document.createElement('input');
    headerCheckbox.type = 'checkbox';
    headerCheckbox.setAttribute('aria-label', 'Обрати всіх');
    headerCheckbox.addEventListener('change', () => {
      rowCheckboxes.forEach((cb) => {
        cb.checked = headerCheckbox.checked;
        if (cb.checked) cdSelectedNames.add(cb.dataset.name);
        else cdSelectedNames.delete(cb.dataset.name);
      });
      updateCooldownButtons(headerCheckbox, rowCheckboxes);
    });
    th.appendChild(headerCheckbox);
    table.querySelector('thead tr').prepend(th);

    const statusTh = document.createElement('th');
    statusTh.className = 'raid-potion-cd-status';
    statusTh.textContent = cooldownLabel;
    table.querySelector('thead tr').appendChild(statusTh);
  }
  logCdStatusCells.clear();

  const rosterEntry = findRosterEntry(statsRaid.raidUrl);

  let players = statsRaid.players || [];
  if (potionsSoftedOnlyCheckbox.checked) {
    players = players.filter((player) => getPlayersWithSoftsSet().has(player.name));
  }
  if (potionsHideHealTankCheckbox.checked) {
    players = players.filter((player) => !isHealOrTankPlayer(rosterEntry, player.name));
  }
  if (cdMode) pruneCdSelection(players.map((p) => p.name));

  players.forEach((player) => {
    const tr = document.createElement('tr');
    tr.className = getPotionRowClass(player, bossCount);
    if (cdMode) {
      const cdTd = document.createElement('td');
      cdTd.className = 'raid-potion-cd-cell';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.dataset.name = player.name;
      cb.checked = cdSelectedNames.has(player.name);
      cb.setAttribute('aria-label', `Обрати ${player.name}`);
      cb.addEventListener('change', () => {
        if (cb.checked) cdSelectedNames.add(player.name);
        else cdSelectedNames.delete(player.name);
        updateCooldownButtons(headerCheckbox, rowCheckboxes);
      });
      rowCheckboxes.push(cb);
      cdTd.appendChild(cb);
      tr.appendChild(cdTd);
    }
    const nameTd = document.createElement('td');
    nameTd.className = 'raid-potion-name-cell';
    const nameWrap = document.createElement('span');
    nameWrap.className = 'potion-name-wrap';
    nameWrap.style.color = getPlayerClassColor(rosterEntry, player.name, classColorMap);
    const specIcon = getPlayerSpecIcon(rosterEntry, player.name);
    if (specIcon) {
      const iconImg = document.createElement('img');
      iconImg.className = 'raid-item-icon';
      iconImg.src = specIconUrl(specIcon);
      iconImg.alt = '';
      nameWrap.appendChild(iconImg);
    }
    const nameEl = document.createElement('span');
    nameEl.textContent = player.name;
    const isGuild = guildMemberNames.has(player.name);
    const ownerName = characterOwnerNames.get(player.name);
    nameEl.setAttribute('aria-label', `${player.name} - ${isGuild ? 'Ностальгія' : 'Легіонер'}${ownerName ? ` (${ownerName})` : ''}`);
    bindTooltip(nameEl);
    nameWrap.appendChild(nameEl);
    nameTd.appendChild(nameWrap);
    tr.appendChild(nameTd);

    const playerSpec = findRosterPlayer(rosterEntry, player.name)?.spec;
    const rankTd = document.createElement('td');
    rankTd.className = 'raid-potion-rank-cell';
    renderRankCell(rankTd, guildRankByNameSpec.get(`${player.name}::${playerSpec}`));
    tr.appendChild(rankTd);

    [player.total, player.potionOfSpeed, player.potionOfWildMagic, player.potionOfInsaneStrength].forEach((value) => {
      const td = document.createElement('td');
      td.textContent = Number(value || 0);
      tr.appendChild(td);
    });

    if (cdMode) {
      const statusTd = document.createElement('td');
      statusTd.className = 'raid-potion-cd-status';
      logCdStatusCells.set(player.name, statusTd);
      paintCdStatusCell(statusTd, player.name);
      tr.appendChild(statusTd);
    }

    tbody.appendChild(tr);
  });

  if (headerCheckbox) headerCheckbox.disabled = !rowCheckboxes.length;
  if (cdMode) updateCooldownButtons(headerCheckbox, rowCheckboxes);
  // Статус КД тягнемо для всіх гравців логу (не лише видимих) - тоді зміна
  // фільтра не потребує нового запиту.
  if (cdMode) loadLogCdStatus((statsRaid.players || []).map((p) => p.name));

  table.appendChild(tbody);
  wrap.appendChild(table);
  potionsContent.appendChild(wrap);
}

// Без логу (офіцеру): "чекбокс / Ім'я / КД <рейд>" для тих, хто софтив або
// передавав софт. Ті самі кнопки "Проставити/Зняти КД" і той самий кеш
// статусу КД, що й у таблиці логу.
function renderSoftersCooldownTable(names, cooldownLabel) {
  logCdStatusCells.clear();
  pruneCdSelection(names);
  const wrap = document.createElement('div');
  wrap.className = 'ranking-table-wrap';
  const table = document.createElement('table');
  table.className = 'raid-table';
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  const cbTh = document.createElement('th');
  cbTh.className = 'raid-potion-cd-cell';
  const headerCheckbox = document.createElement('input');
  headerCheckbox.type = 'checkbox';
  headerCheckbox.setAttribute('aria-label', 'Обрати всіх');
  cbTh.appendChild(headerCheckbox);
  const nameTh = document.createElement('th');
  nameTh.textContent = "Ім'я";
  const statusTh = document.createElement('th');
  statusTh.className = 'raid-potion-cd-status';
  statusTh.textContent = cooldownLabel;
  headRow.append(cbTh, nameTh, statusTh);
  thead.appendChild(headRow);
  table.appendChild(thead);

  const rowCheckboxes = [];
  headerCheckbox.addEventListener('change', () => {
    rowCheckboxes.forEach((cb) => {
      cb.checked = headerCheckbox.checked;
      if (cb.checked) cdSelectedNames.add(cb.dataset.name);
      else cdSelectedNames.delete(cb.dataset.name);
    });
    updateCooldownButtons(headerCheckbox, rowCheckboxes);
  });

  const tbody = document.createElement('tbody');
  names.forEach((name) => {
    const tr = document.createElement('tr');
    const cdTd = document.createElement('td');
    cdTd.className = 'raid-potion-cd-cell';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.dataset.name = name;
    cb.checked = cdSelectedNames.has(name);
    cb.setAttribute('aria-label', `Обрати ${name}`);
    cb.addEventListener('change', () => {
      if (cb.checked) cdSelectedNames.add(name);
      else cdSelectedNames.delete(name);
      updateCooldownButtons(headerCheckbox, rowCheckboxes);
    });
    rowCheckboxes.push(cb);
    cdTd.appendChild(cb);

    const nameTd = document.createElement('td');
    nameTd.className = 'raid-potion-name-cell';
    const nameEl = document.createElement('span');
    nameEl.textContent = name;
    // Колір класу - як на вкладці "Гравці" (дані гільдії).
    nameEl.style.color = classColorMap.get(name) || 'var(--color-text-faint)';
    const ownerName = characterOwnerNames.get(name);
    nameEl.setAttribute('aria-label', `${name} - ${guildMemberNames.has(name) ? 'Ностальгія' : 'Легіонер'}${ownerName ? ` (${ownerName})` : ''}`);
    bindTooltip(nameEl);
    nameTd.appendChild(nameEl);

    const statusTd = document.createElement('td');
    statusTd.className = 'raid-potion-cd-status';
    logCdStatusCells.set(name, statusTd);
    paintCdStatusCell(statusTd, name);
    tr.append(cdTd, nameTd, statusTd);
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  potionsContent.appendChild(wrap);
  updateCooldownButtons(headerCheckbox, rowCheckboxes);
  loadLogCdStatus(names);
}

async function loadPotionsTab() {
  await Promise.all([ensurePotionStatsLoaded(), ensureRaidRostersLoaded(), ensurePersonalStatsLoaded()]);
  renderPotionLogTable(findPotionLogEntry(raid.potion_log_url));
}

// Дозволяє офіцеру в будь-який момент обрати інший лог замість поточного
// через кнопку видалення + повторне "Додати".
async function setPotionLog(raidUrl) {
  try {
    raid = await apiCall('PATCH', `/raids/${raidId}/potion-log`, { token: getSessionToken(), body: { raidUrl } });
    potionsAddBtn.hidden = !isOfficerMode() || Boolean(raid.potion_log_url);
    potionsClearBtn.hidden = !isOfficerMode() || !raid.potion_log_url;
    renderPotionLogTable(findPotionLogEntry(raid.potion_log_url));
  } catch (err) {
    showMessageModal(err.message);
  }
}

// Той самий патерн, що showTransferModal(): попап із <select>, а не
// інлайновий пошук - список логів однаково короткий, і зайвий автокомпліт
// був би зайвим ускладненням.
async function showPotionLogModal() {
  const raids = await ensurePotionStatsLoaded();

  potionLogSelect.innerHTML = '';
  raids.forEach((statsRaid) => {
    const opt = document.createElement('option');
    opt.value = statsRaid.raidUrl;
    opt.textContent = formatPotionLogLabel(statsRaid);
    potionLogSelect.appendChild(opt);
  });
  if (raid.potion_log_url) potionLogSelect.value = raid.potion_log_url;

  openModal(potionLogModal);
}

// Розбито так само, як fetchShardQueueRaw/applyShardQueueRaw - fetchOfficers
// не залежить від raid і може йти паралельно з іншими запитами, applyOfficers
// потребує вже завантаженого raid (renderOfficersPanel читає raid.leader_*).
function fetchOfficers() {
  return apiCall('GET', `/raids/${raidId}/officers`, { token: getSessionToken() });
}

function applyOfficers(officers) {
  raidOfficers = officers;
  raidOfficerIds = new Set(officers.map((o) => o.discord_id));
  officersTab.hidden = !isOfficerMode();
  renderOfficersPanel(officers);
}

async function loadOfficers() {
  applyOfficers(await fetchOfficers());
}

// username і display_name збігаються, якщо основний персонаж не позначено
// (display_name тоді — фолбек на username) — без цього рядок дублюється:
// "Boro - Boro".
function usernameWithDisplayName(username, displayName) {
  return username === displayName ? username : `${username} - ${displayName}`;
}

// Друга колонка — персонажі офіцера з його профілю (characters: "A|B"), що
// засофтили в цьому рейді або передали/отримали софти: видно, хто з
// офіцерів у рейді і на кому.
function officerCharactersCell(characters) {
  const inRaid = getPlayersWithSoftsSet();
  const names = (characters || '').split('|')
    .filter((name) => inRaid.has(name))
    .sort((a, b) => a.localeCompare(b, 'uk'));

  const cell = document.createElement('span');
  cell.className = 'raid-officer-characters';
  if (!names.length) {
    cell.classList.add('penalty-value--none');
    cell.textContent = '—';
    return cell;
  }
  names.forEach((name, index) => {
    if (index) cell.appendChild(document.createTextNode(', '));
    const nameEl = document.createElement('span');
    nameEl.style.color = classColorMap.get(name) || 'var(--color-text-faint)';
    nameEl.textContent = name;
    cell.appendChild(nameEl);
  });
  return cell;
}

function renderOfficersPanel(officers) {
  addOfficerSection.hidden = !isLeader();
  addOfficerInput.disabled = isRaidCompleted();
  officersList.innerHTML = '';

  const leaderLi = document.createElement('li');
  leaderLi.className = 'raid-list-item raid-officer-item';
  const leaderNameWrap = document.createElement('span');
  leaderNameWrap.className = 'raid-list-item-name';
  leaderNameWrap.appendChild(createPlayerBadge(raid.leader_display_name));
  leaderNameWrap.appendChild(
    document.createTextNode(`${usernameWithDisplayName(raid.leader_username, raid.leader_display_name)} (Лідер)`)
  );
  leaderLi.appendChild(leaderNameWrap);
  leaderLi.appendChild(officerCharactersCell(leaderCharacters));
  officersList.appendChild(leaderLi);

  // Лідер часто є й серед офіцерів (сід офіцерів гільдії) — другий рядок зайвий.
  officers = officers.filter((officer) => officer.discord_id !== raid.leader_discord_id);

  if (!officers.length) {
    const li = document.createElement('li');
    li.className = 'raid-list-item';
    li.textContent = 'Поки немає доданих офіцерів.';
    officersList.appendChild(li);
    return;
  }

  officers.forEach((officer) => {
    const li = document.createElement('li');
    li.className = 'raid-list-item raid-officer-item';
    const nameWrap = document.createElement('span');
    nameWrap.className = 'raid-list-item-name';
    nameWrap.appendChild(createPlayerBadge(officer.display_name));
    nameWrap.appendChild(document.createTextNode(usernameWithDisplayName(officer.username, officer.display_name)));
    li.appendChild(nameWrap);
    li.appendChild(officerCharactersCell(officer.characters));

    // Лідер не з офіцерів гільдії прибирає лише тих, кого додав сам.
    if (isLeader() && (currentUser.isGuildOfficer || !officer.is_guild_officer)) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'link-button-std';
      removeBtn.textContent = 'Видалити';
      removeBtn.disabled = isRaidCompleted();
      removeBtn.addEventListener('click', async () => {
        try {
          await apiCall('DELETE', `/raids/${raidId}/officers/${encodeURIComponent(officer.discord_id)}`, { token: getSessionToken() });
          await loadOfficers();
          renderBanner();
        } catch (err) {
          showMessageModal(err.message);
        }
      });
      li.appendChild(removeBtn);
    }

    officersList.appendChild(li);
  });
}

async function addOfficer(user) {
  try {
    await apiCall('POST', `/raids/${raidId}/officers`, { token: getSessionToken(), body: { discordId: user.discordId } });
    await loadOfficers();
    renderBanner();
  } catch (err) {
    showMessageModal(err.message);
  }
}

function createItemIcon(itemId) {
  const icon = document.createElement('img');
  icon.className = 'raid-item-icon';
  icon.src = itemIconUrl(itemId, 'small');
  icon.alt = '';
  icon.dataset.itemId = itemId;
  return icon;
}

function closeItemPicker(listEl) {
  listEl.classList.remove('is-open');
}

function selectItemOption(hiddenInput, triggerBtn, item) {
  hiddenInput.value = item ? item.id : '';
  triggerBtn.innerHTML = '';

  if (!item) {
    triggerBtn.appendChild(document.createTextNode('Немає предметів'));
    return;
  }

  triggerBtn.dataset.itemId = item.id;
  triggerBtn.appendChild(createItemIcon(item.id));
  triggerBtn.appendChild(document.createTextNode(translateItem(item.name)));
}

function renderItemPickerOptions(listEl, hiddenInput, triggerBtn, items) {
  listEl.innerHTML = '';
  items.forEach((item) => {
    const opt = document.createElement('div');
    opt.className = 'raid-item-picker-option';
    opt.setAttribute('role', 'option');
    opt.dataset.itemId = item.id;
    opt.appendChild(createItemIcon(item.id));

    const label = document.createElement('span');
    label.className = itemRarityClass(item.id);
    label.textContent = translateItem(item.name);
    opt.appendChild(label);

    opt.addEventListener('mousedown', (event) => {
      event.preventDefault();
      selectItemOption(hiddenInput, triggerBtn, item);
      closeItemPicker(listEl);
    });

    listEl.appendChild(opt);
  });
}

function populateItemPicker(hiddenInput, triggerBtn, listEl, boss) {
  let items = (itemsCatalog[boss] || {})[raid.difficulty] || [];
  if (!raid.allow_mount_softs) items = items.filter((item) => item.type !== 'Mount');
  renderItemPickerOptions(listEl, hiddenInput, triggerBtn, items);
  selectItemOption(hiddenInput, triggerBtn, items[0]);
  closeItemPicker(listEl);
}

function setupItemPickerToggle(triggerBtn, listEl) {
  triggerBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = !listEl.classList.contains('is-open');
    document.querySelectorAll('.raid-item-picker-list.is-open').forEach((el) => closeItemPicker(el));
    listEl.classList.toggle('is-open', willOpen);
  });
}

function setupWeightToggle(toggleEl, hiddenInput) {
  toggleEl.addEventListener('click', (event) => {
    const btn = event.target.closest('.raid-weight-toggle-btn');
    if (!btn) return;
    hiddenInput.value = btn.dataset.weight;
    toggleEl.querySelectorAll('.raid-weight-toggle-btn').forEach((b) => {
      b.classList.toggle('raid-weight-toggle-btn--active', b === btn);
    });
  });
}

document.addEventListener('click', () => {
  document.querySelectorAll('.raid-item-picker-list.is-open').forEach((el) => closeItemPicker(el));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    document.querySelectorAll('.raid-item-picker-list.is-open').forEach((el) => closeItemPicker(el));
  }
});


function positionItemTooltip(event) {
  const offset = 16;
  const rect = itemTooltipEl.getBoundingClientRect();
  let x = event.clientX + offset;
  let y = event.clientY + offset;
  if (x + rect.width > window.innerWidth) x = event.clientX - rect.width - offset;
  if (y + rect.height > window.innerHeight) y = event.clientY - rect.height - offset;
  itemTooltipEl.style.left = `${Math.max(0, x)}px`;
  itemTooltipEl.style.top = `${Math.max(0, y)}px`;
}

// showBtnTooltip/hideBtnTooltip/bindTooltip/btnTooltipEl - у ui-shared.js
// (спільні для цієї сторінки й shard-queue.js).

document.addEventListener('mousemove', (event) => {
  if (event.target.closest('.raid-remove-btn')) {
    if (currentTooltipItemId !== null) {
      itemTooltipEl.hidden = true;
      currentTooltipItemId = null;
    }
    return;
  }

  // Сенсорний екран: тап у випадаючому списку предметів імітує mousemove,
  // і опис перекривав би сам список - там опису не показуємо.
  const inTouchPicker = NO_HOVER_MEDIA.matches && event.target.closest('.raid-item-picker');
  const target = inTouchPicker ? null : event.target.closest('[data-item-id]');
  if (!target) {
    if (currentTooltipItemId !== null) {
      itemTooltipEl.hidden = true;
      currentTooltipItemId = null;
    }
    return;
  }

  if (target.dataset.itemId !== currentTooltipItemId) {
    itemTooltipEl.innerHTML = itemTooltipHtml(target.dataset.itemId);
    currentTooltipItemId = target.dataset.itemId;
  }

  itemTooltipEl.hidden = false;
  positionItemTooltip(event);
});

document.addEventListener('mouseout', (event) => {
  if (!event.relatedTarget) {
    itemTooltipEl.hidden = true;
    currentTooltipItemId = null;
  }
});

const LS_CHAR_KEY = 'rm_selected_character';

function updateSoftPlayerNameColor() {
  const color = classColorMap.get(softPlayerNameInput.value);
  softPlayerNameInput.style.color = color || 'var(--color-text-faint)';
}

// Останній пункт списку "Мій персонаж" — не персонаж, а дія: відкриває
// попап швидкого додавання (основне місце для цього — профіль).
const ADD_CHARACTER_OPTION = '__add_character__';
let lastSoftPlayerName = '';

function populateMyCharacters() {
  softPlayerNameInput.innerHTML = '';
  noCharactersHint.hidden = myCharacters.length > 0;

  // Без персонажів список інакше одразу стояв би на "Додати" — і вибрати
  // його вдруге було б неможливо (change не спрацює).
  if (!myCharacters.length) {
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '— немає персонажів —';
    placeholder.disabled = true;
    softPlayerNameInput.appendChild(placeholder);
  }

  myCharacters.forEach(({ characterName: name }) => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    const color = classColorMap.get(name);
    opt.style.color = color || 'var(--color-text-faint)';
    softPlayerNameInput.appendChild(opt);
  });

  const addOpt = document.createElement('option');
  addOpt.value = ADD_CHARACTER_OPTION;
  addOpt.textContent = '+ Додати персонажа…';
  addOpt.style.color = 'var(--color-link)';
  softPlayerNameInput.appendChild(addOpt);

  // Персонаж, яким уже софтиш у цьому рейді, важливіший за останній
  // обраний: іншими тут софтити все одно не можна.
  const saved = localStorage.getItem(LS_CHAR_KEY);
  const softed = getMySoftedCharacter();
  if (softed) {
    softPlayerNameInput.value = softed;
  } else if (saved && myCharacters.some((c) => c.characterName === saved)) {
    softPlayerNameInput.value = saved;
  } else {
    softPlayerNameInput.selectedIndex = 0;
  }
  lastSoftPlayerName = softPlayerNameInput.value;
  updateSoftPlayerNameColor();
  applySoftFormLockState();
}

// firstCharacter: відкрито автоматично, бо персонажів ще нема.
function openAddCharacterModal({ firstCharacter = false } = {}) {
  addCharacterModalTitle.textContent = firstCharacter ? 'Спочатку додай персонажа' : 'Додати персонажа';
  addCharacterModalText.textContent = firstCharacter
    ? "Щоб софтити предмети, потрібен хоча б один твій персонаж. Впиши ім'я точно як у грі — він збережеться в профілі й буде доступний у всіх рейдах."
    : "Впиши ім'я точно як у грі. Персонаж збережеться в профілі й буде доступний у всіх рейдах.";
  addCharacterInput.value = '';
  openModal(addCharacterModal);
}

function closeAddCharacterModal() {
  closeModal(addCharacterModal);
}

addCharacterForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const characterName = addCharacterInput.value.trim();
  if (!characterName) return;

  addCharacterConfirmBtn.disabled = true;
  setModalBusy(addCharacterModal, true);
  try {
    const list = await apiCall('POST', '/auth/me/characters', {
      token: getSessionToken(),
      body: { characterName }
    });
    // Сервер сам виправляє регістр імені — шукаємо доданого без нього.
    const lower = characterName.toLocaleLowerCase('uk');
    const added = list.find((c) => c.characterName.toLocaleLowerCase('uk') === lower);
    myCharacters = list;
    if (added) localStorage.setItem(LS_CHAR_KEY, added.characterName);
    closeAddCharacterModal();
    populateMyCharacters();
    renderPlayersTable();
    renderItemsTable();
  } catch (err) {
    showMessageModal(err.message);
  } finally {
    addCharacterConfirmBtn.disabled = false;
    setModalBusy(addCharacterModal, false);
  }
});

addCharacterCancelBtn.addEventListener('click', closeAddCharacterModal);
addCharacterModalBackdrop.addEventListener('click', closeAddCharacterModal);
onModalCancel(addCharacterModal, closeAddCharacterModal);

function populateBossSelect(selectEl) {
  selectEl.innerHTML = '';
  bossesWithCatalog().forEach((boss) => {
    const opt = document.createElement('option');
    opt.value = boss;
    opt.textContent = translateBoss(boss);
    selectEl.appendChild(opt);
  });
}

function groupReservesByPlayer(list) {
  const map = new Map();
  list.forEach((r) => {
    if (r.player_name === null) return; // приховано сервером (режим hidden_reserves)
    if (!map.has(r.player_name)) map.set(r.player_name, []);
    map.get(r.player_name).push(r);
  });
  return map;
}

// Той самий набір імен, що потрапляє у таб "Гравці" - засофчені +
// учасники передач софту (можуть мати 0 власних софтів).
function getPlayersWithSoftsSet() {
  const names = new Set(groupReservesByPlayer(reserves).keys());
  weightTransfers.forEach((t) => {
    names.add(t.from_player);
    names.add(t.to_player);
  });
  return names;
}

function renderPlayersTable() {
  raidPlayersBody.innerHTML = '';
  // Друга колонка "Офіцерів" залежить від того, хто засофтив.
  if (isOfficerMode()) renderOfficersPanel(raidOfficers);

  const grouped = groupReservesByPlayer(reserves);

  // Гравці з трансферами (можуть мати 0 власних софтів) теж повинні з'являтись
  weightTransfers.forEach((t) => {
    if (!grouped.has(t.from_player)) grouped.set(t.from_player, []);
    if (!grouped.has(t.to_player)) grouped.set(t.to_player, []);
  });

  const names = [...grouped.keys()].sort((a, b) => a.localeCompare(b, 'uk'));

  if (!names.length) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.textContent = 'Ще немає софтів.';
    tr.appendChild(td);
    raidPlayersBody.appendChild(tr);
    return;
  }

  const myNames = myCharNames();
  const myTransfer = getMyTransfer();

  names.forEach((name, index) => {
    const tr = document.createElement('tr');

    const numTd = document.createElement('td');
    numTd.textContent = index + 1;
    tr.appendChild(numTd);

    const nameTd = document.createElement('td');
    const nameWrap = document.createElement('span');
    nameWrap.className = 'raid-player-name-cell';
    nameWrap.appendChild(createPlayerBadge(name));

    let nameEl;
    if (personalAnalyticsNames.has(name)) {
      nameEl = document.createElement('a');
      nameEl.href = `../../guild-ranking/?${new URLSearchParams({ view: 'player', player: name }).toString()}`;
      nameEl.textContent = name;
    } else {
      nameEl = document.createElement('span');
      nameEl.textContent = name;
    }
    nameEl.style.color = classColorMap.get(name) || 'var(--color-text-faint)';

    const ownerName = characterOwnerNames.get(name);
    if (ownerName) {
      nameEl.setAttribute('aria-label', ownerName);
      bindTooltip(nameEl);
    }
    nameWrap.appendChild(nameEl);

    const queuedResources = shardQueueIconsByName.get(name);
    if (queuedResources) {
      const labels = { shard: 'Уламки', blood: 'Кров' };
      ['shard', 'blood'].forEach((resourceType) => {
        if (queuedResources.has(resourceType)) {
          nameWrap.appendChild(createResourceIcon(resourceType, `${labels[resourceType]} — №${queuedResources.get(resourceType)} у черзі`));
        }
      });
    }
    nameTd.appendChild(nameWrap);
    tr.appendChild(nameTd);

    const itemsTd = document.createElement('td');
    itemsTd.className = 'raid-softs-col';
    const manageable = canManage(name);

    const fromTransfer = weightTransfers.find((t) => t.from_player === name);
    if (fromTransfer) {
      const indicator = document.createElement('span');
      indicator.className = 'raid-transfer-indicator raid-transfer-indicator--from';
      indicator.textContent = `→ ${fromTransfer.to_player}`;
      itemsTd.appendChild(indicator);

      const canCancel = isOfficerMode() || myNames.includes(name);
      if (canCancel && !isRaidCompleted()) {
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'raid-remove-btn';
        cancelBtn.setAttribute('aria-label', 'Скасувати передачу софту');
        cancelBtn.textContent = '✕';
        cancelBtn.addEventListener('click', () => deleteTransfer(name));
        bindTooltip(cancelBtn);
        itemsTd.appendChild(cancelBtn);
      }
    }

    const playerReserves = grouped.get(name);

    playerReserves.forEach((r) => {
      const itemSpan = document.createElement('span');
      itemSpan.className = 'raid-reserve-item';
      itemSpan.dataset.itemId = r.item_id;

      const effectiveWeight = (r.weight || 0) + (r.bonus_weight || 0) + (r.officer_bonus_weight || 0);

      const weightBadge = document.createElement('span');
      weightBadge.className = 'raid-weight-badge';
      weightBadge.textContent = formatWeight(effectiveWeight);
      itemSpan.appendChild(weightBadge);

      const itemInfo = findItemInfo(r.item_id, r.boss);
      itemSpan.appendChild(createItemIcon(r.item_id));
      const nameEl = document.createElement('span');
      nameEl.className = `${itemRarityClass(r.item_id)}${r.is_received ? ' raid-item-received' : ''}`;
      nameEl.textContent = ` ${itemInfo ? translateItem(itemInfo.name) : `#${r.item_id}`}`;
      itemSpan.appendChild(nameEl);

      if (manageable) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'raid-remove-btn';
        delBtn.textContent = '✕';
        delBtn.setAttribute('aria-label', 'Видалити цей софт');
        delBtn.disabled = isRaidCompleted();
        delBtn.addEventListener('click', () => removeReserve(r));
        bindTooltip(delBtn);
        itemSpan.appendChild(delBtn);
      }

      itemsTd.appendChild(itemSpan);
    });

    tr.appendChild(itemsTd);

    raidPlayersBody.appendChild(tr);
  });
}

function buildBonusControls({ reserveId, bonusWeight, canAdd, canRemove }) {
  const bonusSpan = document.createElement('span');
  bonusSpan.className = 'raid-bonus-controls';

  if (bonusWeight > 0) {
    const chip = document.createElement('span');
    chip.className = 'raid-bonus-chip';
    chip.textContent = `+${bonusWeight}`;
    bonusSpan.appendChild(chip);
  }

  // Бонусний пул (передана вага чи грант офіцера) можна стакати на одному
  // предметі цілком - "+" є, поки в пулі щось лишилось.
  if (canAdd) {
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'raid-transfer-btn raid-transfer-btn--add';
    addBtn.textContent = '+';
    addBtn.setAttribute('aria-label', 'Додати бонусний софт');
    addBtn.addEventListener('click', () => changeBonusWeight(reserveId, 1));
    bindTooltip(addBtn);
    bonusSpan.appendChild(addBtn);
  }

  if (canRemove) {
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'raid-remove-btn';
    removeBtn.textContent = '−';
    removeBtn.setAttribute('aria-label', 'Прибрати бонусний софт');
    removeBtn.addEventListener('click', () => changeBonusWeight(reserveId, -1));
    bindTooltip(removeBtn);
    bonusSpan.appendChild(removeBtn);
  }

  return bonusSpan;
}

// Групує резерви по вазі — окремий рядок на кожну вагу, щоб не плодити
// купу однакових чіпсів "x1" поряд з кожним іменем.
// Тултіп імені на вкладці "Предмети": з чого складається вага софту.
// bonus_weight у базі - одне число без джерела, тож якщо в гравця і
// передача, і грант офіцера, розділити його по предмету неможливо -
// показуємо одним рядком. officer_bonus_weight - старий механізм бонусу
// офіцера (давні рейди), рахуємо його до "Від офіцера".
function reserveSourcesLabel(r) {
  const bonus = r.bonus_weight || 0;
  const transfer = weightTransfers.find((t) => t.to_player === r.player_name);
  const grant = bonusGrants.find((g) => g.player_name === r.player_name);
  let officerBonus = r.officer_bonus_weight || 0;
  const lines = [`Свої: ${r.weight || 0}`];

  if (bonus > 0) {
    if (transfer && grant) lines.push(`Бонусні (передані від ${transfer.from_player} і від офіцера): ${bonus}`);
    else if (transfer) lines.push(`Передані від ${transfer.from_player}: ${bonus}`);
    else if (grant) officerBonus += bonus;
    else lines.push(`Бонусні: ${bonus}`);
  }
  if (officerBonus > 0) lines.push(`Від офіцера: ${officerBonus}`);
  return lines.join('\n');
}

function buildReservesByWeight(reservers) {
  const wrap = document.createElement('div');
  wrap.className = 'raid-reserve-weight-list';

  const byWeight = new Map();
  reservers.forEach((r) => {
    const effectiveWeight = (r.weight || 0) + (r.bonus_weight || 0) + (r.officer_bonus_weight || 0);

    if (!byWeight.has(effectiveWeight)) byWeight.set(effectiveWeight, { visible: [], hidden: 0 });
    if (r.player_name !== null) {
      byWeight.get(effectiveWeight).visible.push({ name: r.player_name, id: r.id, reserve: r });
    } else byWeight.get(effectiveWeight).hidden++;
  });

  const rows = [...byWeight.keys()]
    .map((weight) => ({ weight, entry: byWeight.get(weight) }))
    .sort((a, b) => a.weight - b.weight);

  rows.forEach(({ weight, entry }) => {
    const row = document.createElement('div');
    row.className = 'raid-reserve-weight-row';

    const weightBadge = document.createElement('span');
    weightBadge.className = 'raid-weight-badge';
    weightBadge.textContent = formatWeight(weight);
    row.appendChild(weightBadge);

    const namesSpan = document.createElement('span');
    namesSpan.className = 'raid-reserve-weight-names';

    const visibleNames = entry.visible;
    visibleNames.forEach(({ name, reserve }, i) => {
      // Без pending: мінус до ролу показуємо лише коли штраф уже застосований
      // до рейду, інакше поруч з іменем висіло б число, якого в рейді ще нема.
      const p = penaltiesList.find((x) => x.player_name === name && !x.pending);
      const nameSpan = document.createElement('span');
      nameSpan.style.color = classColorMap.get(name) || 'var(--color-text-faint)';
      nameSpan.textContent = name;
      // Таблиця обрізає CSS-тултіпи (overflow) - тому JS-тултіп.
      nameSpan.setAttribute('aria-label', reserveSourcesLabel(reserve));
      bindTooltip(nameSpan);
      namesSpan.appendChild(nameSpan);
      if (p && p.roll_penalty > 0) {
        const penSpan = document.createElement('span');
        penSpan.className = 'penalty-value--active';
        penSpan.textContent = ` (-${p.roll_penalty})`;
        namesSpan.appendChild(penSpan);
      }

      const isLast = i === visibleNames.length - 1 && !entry.hidden;
      if (!isLast) namesSpan.appendChild(document.createTextNode(', '));
    });
    if (entry.hidden) {
      if (visibleNames.length) namesSpan.appendChild(document.createTextNode(', '));
      namesSpan.appendChild(document.createTextNode(`+${entry.hidden} гравців`));
    }
    row.appendChild(namesSpan);

    wrap.appendChild(row);
  });

  return wrap;
}

function renderItemsTable() {
  raidItemsList.innerHTML = '';

  const myReceivedForItems = getMyReceivedTransfer();
  const myBonusGrantForItems = getMyBonusGrant();
  const myNamesForItems = myCharNames();
  let bonusPoolForItems = 0;
  let usedBonusForItems = 0;
  if ((myReceivedForItems || myBonusGrantForItems) && currentUser) {
    // Пул за джерелом бонусу: передача ваги дає ліміт рейду, грант офіцера -
    // його кількість, 1-5 (та сама формула, що й у воркері, getBonusPool).
    bonusPoolForItems = (myReceivedForItems ? transferBonusFor(myReceivedForItems.from_player) : 0)
      + (myBonusGrantForItems ? myBonusGrantForItems.amount ?? 1 : 0);
    usedBonusForItems = reserves
      .filter((r) => myNamesForItems.includes(r.player_name))
      .reduce((s, r) => s + (r.bonus_weight || 0), 0);
    bonusPoolBanner.hidden = false;
    const bonusSource = [
      myReceivedForItems && `від ${myReceivedForItems.from_player}`,
      myBonusGrantForItems && 'від офіцера'
    ].filter(Boolean).join(' і ');
    bonusPoolBanner.textContent = myReceivedForItems && myBonusGrantForItems
      ? `Бонусні софти (${bonusSource}): ${usedBonusForItems}/${bonusPoolForItems} використано.`
      : `Бонусні софти ${bonusSource}: ${usedBonusForItems}/${bonusPoolForItems} використано.`;
  } else {
    bonusPoolBanner.hidden = true;
  }

  // Показуємо лише засофчені предмети (раніше це був чекбокс "Тільки
  // засофчені", тепер поведінка постійна). Окремий фільтр маунтів більше не
  // потрібен: маунт без софтів і так не проходить умову нижче.
  const isSofted = (item) => (raid.hidden_reserves && !isOfficerMode()
    ? reserves.some((r) => r.item_id === item.id && r.discord_id === currentUser?.discordId)
    : reserves.some((r) => r.item_id === item.id));

  const bonusCtx = {
    myNames: myNamesForItems,
    hasBonusPool: Boolean(myReceivedForItems || myBonusGrantForItems),
    canAdd: usedBonusForItems < bonusPoolForItems
  };

  // У режимі прихованих софтів не-офіцер бачить лише свої софти, тож
  // порожній бос там не означає "ніхто не софтив" - позначку не ставимо.
  const canTellEmpty = !raid.hidden_reserves || isOfficerMode();

  // Замість дропдауна з вибором боса - усі боси одразу, кожен окремою
  // таблицею. Бос лишається в списку навіть без жодного софта: тоді його
  // таблиця складається з одного рядка-заголовка.
  const presentNames = raidPresentNamesLower();
  bossesWithCatalog().forEach((boss) => {
    const items = ((itemsCatalog[boss] || {})[raid.difficulty] || []).filter(isSofted);
    raidItemsList.appendChild(buildBossItemsTable(boss, items, canTellEmpty, bonusCtx, presentNames));
  });
}

function buildBossItemsTable(boss, items, canTellEmpty, bonusCtx, presentNames) {
  const wrap = document.createElement('div');
  wrap.className = 'ranking-table-wrap';

  const table = document.createElement('table');
  table.className = 'raid-table raid-items-table';

  // Ширини колонок задає <colgroup>, а не перший рядок: заголовок боса
  // йде через colspan=2 і при table-layout:fixed сам їх не визначає.
  const colgroup = document.createElement('colgroup');
  colgroup.appendChild(document.createElement('col'));
  colgroup.appendChild(document.createElement('col'));
  table.appendChild(colgroup);

  const tbody = document.createElement('tbody');
  tbody.appendChild(buildItemsBossHeaderRow(boss, canTellEmpty && items.length === 0, presentNames));
  items.forEach((item) => {
    tbody.appendChild(buildItemRow(item, bonusCtx));
  });
  table.appendChild(tbody);

  wrap.appendChild(table);
  return wrap;
}

function buildItemsBossHeaderRow(boss, isEmpty, presentNames) {
  const tr = document.createElement('tr');
  tr.className = 'raid-items-boss-row';
  const td = document.createElement('td');
  td.colSpan = 2;
  const head = document.createElement('div');
  head.className = 'raid-items-boss-head';

  const nameSpan = document.createElement('span');
  nameSpan.textContent = translateBoss(boss);
  head.appendChild(nameSpan);

  if (isEmpty) {
    const emptySpan = document.createElement('span');
    emptySpan.className = 'raid-items-boss-empty';
    emptySpan.textContent = 'Софти відсутні';
    head.appendChild(emptySpan);
  }

  const buffList = buildBossBuffQueueList(boss, presentNames);
  if (buffList) head.appendChild(buffList);

  td.appendChild(head);
  tr.appendChild(td);
  return tr;
}

// Праворуч у рядку боса — хто з присутніх у рейді стоїть у черзі на
// посилення на цього боса: іконка посилення з номером у черзі + ім'я.
function buildBossBuffQueueList(boss, presentNames) {
  const queued = (buffQueueByBoss.get(boss) || [])
    .filter((q) => presentNames.has(q.playerName.toLocaleLowerCase('uk')));
  if (!queued.length) return null;

  const list = document.createElement('span');
  list.className = 'raid-items-buff-list';
  queued.forEach((q) => {
    const item = document.createElement('span');
    item.className = 'raid-items-buff-item';
    const tooltip = `${translateBuffType(q.typeLabel)} — №${q.position} у черзі${q.buffed ? ', посилений' : ''}`;
    item.appendChild(createBuffQueueIcon(q.typeLabel, q.position, tooltip, q.buffed));
    const name = document.createElement('span');
    name.textContent = q.playerName;
    name.style.color = classColorMap.get(q.playerName) || 'var(--color-text-faint)';
    item.appendChild(name);
    list.appendChild(item);
  });
  return list;
}

function buildItemRow(item, bonusCtx) {
  const tr = document.createElement('tr');

  const nameTd = document.createElement('td');
  const nameWrap = document.createElement('span');
  nameWrap.className = 'raid-item-name-cell';

  // data-item-id (тригер тултіпа) висить на внутрішньому span з іконкою та
  // назвою, а не на .raid-item-name-cell: та розтягнута на всю ширину
  // комірки під кнопку бонусної ваги, тому тултіп виринав би й на порожньому
  // місці праворуч від назви.
  const nameHit = document.createElement('span');
  nameHit.className = 'raid-item-name-hit';
  nameHit.dataset.itemId = item.id;
  nameHit.appendChild(createItemIcon(item.id));
  const nameSpan = document.createElement('span');
  nameSpan.className = itemRarityClass(item.id);
  nameSpan.textContent = translateItem(item.name);
  nameHit.appendChild(nameSpan);
  nameWrap.appendChild(nameHit);
  nameTd.appendChild(nameWrap);
  tr.appendChild(nameTd);

  const reserversTd = document.createElement('td');
  reserversTd.className = 'raid-softs-col';
  const reservers = reserves.filter((r) => r.item_id === item.id);

  const myReserveForItem = reservers.find((r) => bonusCtx.myNames.includes(r.player_name));
  const bonusContext = bonusCtx.hasBonusPool && currentUser && !isRaidCompleted() && myReserveForItem
    ? {
      reserveId: myReserveForItem.id,
      bonusWeight: myReserveForItem.bonus_weight || 0,
      canAdd: bonusCtx.canAdd,
      canRemove: (myReserveForItem.bonus_weight || 0) > 0
    }
    : null;

  // Кнопка керування бонусною вагою - приклеєна до правого краю колонки
  // "Предмет", а не до імені гравця в колонці софтів.
  if (bonusContext) nameWrap.appendChild(buildBonusControls(bonusContext));

  if (raid.hidden_reserves && !isOfficerMode()) {
    // Приховані резерви - імена інших не показуємо.
    reserversTd.textContent = '';
  } else if (!reservers.length) {
    reserversTd.textContent = '—';
  } else {
    reserversTd.appendChild(buildReservesByWeight(reservers));
  }

  tr.appendChild(reserversTd);
  return tr;
}

function describeAuditAction(entry) {
  const d = entry.detail || {};
  const hideSoftDetails = raid.hidden_reserves && !isOfficerMode();
  switch (entry.action) {
    case 'raid_create': return 'створив рейд';
    case 'soft_add': return hideSoftDetails ? 'софтнув' : `софтнув ${translateBoss(d.boss)} (${formatWeight(d.weight)})`;
    case 'soft_remove': return hideSoftDetails ? 'видалив софт' : `видалив софт ${d.boss ? translateBoss(d.boss) : ''}`.trim();
    case 'soft_remove_all': return 'очистив усі свої софти';
    case 'penalty_add': {
      const times = d.count > 1 ? ` ×${d.count}` : '';
      return `оштрафував ${d.playerName}: ${d.boss ? `${translateBoss(d.boss)}: ` : ''}${d.reason} (${formatPenaltyValue(d.rollPenalty, d.softPenalty)})${times}`;
    }
    case 'penalty_remove':
      return `зняв штраф з ${d.playerName}: ${d.reason || 'без причини'} (${formatPenaltyValue(d.rollPenalty, d.softPenalty)})`;
    case 'soft_penalty_trim': {
      const what = d.to === 0 ? 'зняв софт' : `зменшив софт до ${formatWeight(d.to)}`;
      return hideSoftDetails
        ? `${what} через штраф`
        : `${what} гравцю ${d.playerName} через штраф${d.boss ? ` (${translateBoss(d.boss)})` : ''}`;
    }
    case 'officer_assign': return hideSoftDetails ? 'призначив софт гравцю' : `призначив софт гравцю ${d.playerName} (${translateBoss(d.boss)})`;
    case 'lock': return 'заблокував рейд';
    case 'unlock': return 'розблокував рейд';
    case 'settings_change': return 'змінив налаштування рейду';
    case 'lk_only_cleanup': return 'видалив софти босів окрім Ліча';
    case 'bonus_trim':
      return hideSoftDetails
        ? 'зменшив бонусні софти під новий ліміт'
        : `зменшив бонусні софти гравцю ${d.playerName} до ${d.to} під новий ліміт`;
    case 'item_received': return d.received ? 'позначив предмет отриманим' : 'скасував "отримано"';
    case 'officer_bonus_weight':
      return hideSoftDetails
        ? `${d.delta > 0 ? 'додав' : 'прибрав'} офіцерський софт`
        : `${d.delta > 0 ? 'додав' : 'прибрав'} офіцерський софт гравцю ${d.playerName} (${translateBoss(d.boss)})`;
    case 'signup_status': return `змінив статус запису ${d.characterName}: ${SIGNUP_STATUS_LABELS[d.from] || d.from} → ${SIGNUP_STATUS_LABELS[d.to] || d.to}`;
    case 'signup_remove': return `видалив запис ${d.characterName}`;
    case 'cooldowns_set':
    case 'cooldowns_clear': {
      const label = RAID_COOLDOWN_LABELS[d.cooldown] || 'КД';
      const names = d.characters || [];
      return `${entry.action === 'cooldowns_set' ? 'проставив' : 'зняв'} ${label}: ${names.length ? names.join(', ') : 'нікому'}`;
    }
    case 'hide_reserves': return "увімкнув режим прихованих софтів";
    case 'show_reserves': return "вимкнув режим прихованих софтів";
    case 'complete': return 'завершив рейд';
    case 'reactivate': return 'реактивував рейд';
    case 'officer_add': return `додав офіцера ${d.username || d.discordId}`;
    case 'officer_remove': return `видалив офіцера ${d.discordId}`;
    case 'weight_transfer': return `передав софти гравцю ${d.toPlayer}`;
    case 'weight_transfer_cancel': return `скасував передачу софтів від ${d.fromPlayer} до ${d.toPlayer}`;
    case 'bonus_grant': {
      // Записи до появи кількості - без amount, тобто 1.
      const what = `${d.amount ?? 1} ${bonusSoftsWord(d.amount ?? 1)}`;
      return hideSoftDetails ? `призначив ${what}` : `призначив ${what} гравцю ${d.playerName}`;
    }
    case 'bonus_grant_change':
      return hideSoftDetails
        ? 'змінив кількість бонусних софтів'
        : `змінив бонусний софт гравцю ${d.playerName}: ${d.from} → ${d.to}`;
    case 'bonus_grant_cancel':
      return hideSoftDetails ? 'скасував бонусний софт' : `скасував бонусний софт гравцю ${d.playerName}`;
    case 'giveaway_start': {
      const all = d.prizes || [];
      const prizes = all.filter((p) => !p.hidden).map((p) => {
        const what = p.gold != null ? `${p.gold} золота` : p.name;
        return p.count > 1 ? `${what} ×${p.count}` : what;
      });
      // Приховані - одним підсумком, без назв і кількостей: вони підказали б,
      // що розігрується.
      const hidden = all.filter((p) => p.hidden).length;
      if (hidden) {
        const n10 = hidden % 10;
        const n100 = hidden % 100;
        const word = n10 === 1 && n100 !== 11 ? 'прихований приз'
          : n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14) ? 'приховані призи' : 'прихованих призів';
        prizes.push(hidden === 1 ? word : `${hidden} ${word}`);
      }
      return `почав розіграш: ${prizes.join(', ')}`;
    }
    case 'giveaway_cancel': return 'скасував розіграш';
    case 'reminder_sent': return `надіслав нагадування в Discord${d.note ? ` (${d.note})` : ''}`;
    case 'reminder_scheduled': return `запланував нагадування в Discord на ${formatDateTimeKyiv(d.sendAt)}${d.note ? ` (${d.note})` : ''}`;
    case 'reminder_cancelled': return `скасував нагадування в Discord на ${formatDateTimeKyiv(d.sendAt)}`;
    case 'giveaway_reroll': {
      const prize = d.prize?.gold != null ? `${d.prize.gold} золота` : d.prize?.name || 'приз';
      return `перекинув ${prize}${d.previousWinner ? ` (був ${d.previousWinner})` : ''}`;
    }
    case 'giveaway_pass': {
      const prize = d.prize?.gold != null ? `${d.prize.gold} золота` : d.prize?.name || 'приз';
      return `передав ${prize} гравцю ${d.winner} (відмова: ${d.previousWinner})`;
    }
    case 'giveaway_delivered':
    case 'giveaway_undelivered': {
      const prize = d.prize?.gold != null ? `${d.prize.gold} золота` : d.prize?.name || 'приз';
      return `${entry.action === 'giveaway_delivered' ? 'видав' : 'скасував видачу'} ${prize} гравцю ${d.winner}`;
    }
    default: return entry.action;
  }
}

function renderAuditList() {
  auditListEl.innerHTML = '';

  if (!auditEntries.length) {
    auditListEl.textContent = 'Аудит порожній.';
    return;
  }

  auditEntries.forEach((entry) => {
    const row = document.createElement('div');
    row.className = 'raid-audit-row';

    const time = document.createElement('span');
    time.className = 'raid-audit-time';
    time.textContent = formatDateTimeKyiv(entry.created_at);
    row.appendChild(time);

    const text = document.createElement('span');
    text.textContent = ` ${entry.actor_name} — ${describeAuditAction(entry)}`;
    row.appendChild(text);

    auditListEl.appendChild(row);
  });
}

async function loadRaid() {
  raid = await apiCall('GET', `/raids/${raidId}`, { token: getSessionToken() });
}

// Одним запитом (Worker: /raids/{id}/snapshot) усе, що раніше було 10
// окремими запитами при відкритті сторінки й на кожному оновленні: рейд,
// софти, офіцери, передачі, бонуси, черги на уламки й на посилення. Кожен
// запит — окремий запуск Worker'а в ліміт безкоштовного тарифу. Повертає
// офіцерів — їх застосовує викликач (applyOfficers перемальовує панель).
// Черги на уламки й посилення під час рейду майже не змінюються, а читати
// їх з бази дорого (ліміт D1 на прочитані рядки) — тож у snapshot вони
// приходять не частіше ніж раз на хвилину і лише в активній вкладці.
const QUEUES_REFRESH_MS = 60000;
// Розіграш призів (scripts/raid-giveaway.js): створюється після першого
// snapshot, коли вже відомо, чи гравець офіцер.
let raidGiveaway = null;
let giveawaySummary = null;
// Картка "Переможці" (initGiveawayWinners) і скільки в ній рядків.
let giveawayWinners = null;
let giveawayWinnersCount = 0;

// Чернетка розіграшу (snapshot.giveawayDraftAt): офіцер формує призи -
// гравці бачать вкладку "Лудоманія" з позначкою-подарунком і умовами участі.
let giveawayDraftAt = null;
const prizesTabSoon = prizesTab.querySelector('.giveaway-tab-soon');

function syncPrizesTab() {
  const upcoming = Boolean(giveawayDraftAt) && giveawaySummary?.status !== 'active' && !isRaidCompleted();
  prizesTab.hidden = !(isOfficerMode() || giveawayWinnersCount > 0 || upcoming);
  prizesTabSoon.hidden = !upcoming;
}
let queuesLoadedAt = 0;

async function loadSnapshot() {
  const withQueues = !queuesLoadedAt || (!document.hidden && Date.now() - queuesLoadedAt >= QUEUES_REFRESH_MS);
  const snapshot = await apiCall('GET', `/raids/${raidId}/snapshot${withQueues ? '?queues=1' : ''}`, { token: getSessionToken() });
  if (withQueues) queuesLoadedAt = Date.now();
  raid = snapshot.raid;
  reserves = snapshot.reserves;
  weightTransfers = snapshot.transfers;
  bonusGrants = snapshot.bonusGrants;
  leaderCharacters = snapshot.leaderCharacters;
  // Черги прив'язані до дня тижня рейду — тож лише після raid.
  applyShardQueueRaw(snapshot.shardQueue);
  applyBuffQueueRaw(snapshot.buffQueue);
  giveawaySummary = snapshot.giveaway ?? null;
  giveawayDraftAt = snapshot.giveawayDraftAt ?? null;
  raidGiveaway?.onSnapshot(giveawaySummary);
  raidGiveaway?.onDraftStamp(giveawayDraftAt);
  syncPrizesTab();
  return snapshot.officers;
}

async function loadReserves() {
  reserves = await apiCall('GET', `/raids/${raidId}/reserves`, { token: getSessionToken() });
}

async function loadTransfers() {
  try {
    weightTransfers = await apiCall('GET', `/raids/${raidId}/transfers`, { token: getSessionToken() });
  } catch {
    weightTransfers = [];
  }
}

async function loadBonusGrants() {
  try {
    bonusGrants = await apiCall('GET', `/raids/${raidId}/bonus-grants`, { token: getSessionToken() });
  } catch {
    bonusGrants = [];
  }
}

// Кому можна передати: ростер гільдії + усі видимі учасники рейду
// (легіонери), без власних персонажів і тих, хто вже бере участь у передачі.
// Раніше список будувався лише з софтів рейду — у режимі прихованих софтів
// чужі імена там null, і модалка падала; а гравця, що ще не софтив, не можна
// було обрати зовсім. Вільний текст теж дозволений (легіонер не в ростері).
function transferTakenNamesLower() {
  return new Set([
    ...myCharNames(),
    ...weightTransfers.map((t) => t.from_player),
    ...weightTransfers.map((t) => t.to_player)
  ].map((n) => n.toLocaleLowerCase('uk')));
}

function transferCandidateNames() {
  const taken = transferTakenNamesLower();
  const names = new Set(guildMemberNamesSorted);
  reserves.forEach((r) => { if (r.player_name) names.add(r.player_name); });
  return [...names]
    .filter((n) => !taken.has(n.toLocaleLowerCase('uk')))
    .sort((a, b) => a.localeCompare(b, 'uk'));
}

function showTransferModal() {
  if (!myCharNames().length) return;
  transferToPlayerInput.value = '';
  transferModalText.textContent = "Обери кому ти хочеш передати свої софти - відповідний гравець отримає сповіщення";
  openModal(transferModal);
  transferToPlayerInput.focus();
}

function deleteTransfer(fromPlayer) {
  cancelTransferModalText.textContent = `Скасувати передачу софту від ${fromPlayer}?`;
  cancelTransferModal._fromPlayer = fromPlayer;
  openModal(cancelTransferModal);
}

cancelTransferConfirmBtn.addEventListener('click', async () => {
  const fromPlayer = cancelTransferModal._fromPlayer;
  cancelTransferConfirmBtn.disabled = true;
  setModalBusy(cancelTransferModal, true);
  try {
    await apiCall('DELETE', `/raids/${raidId}/transfers/${encodeURIComponent(fromPlayer)}`, { token: getSessionToken() });
    closeModal(cancelTransferModal);
    await loadTransfers();
    await loadReserves();
    renderPlayersTable();
    renderItemsTable();
    applySoftFormLockState();
  } catch (err) {
    showMessageModal(err.message);
  } finally {
    cancelTransferConfirmBtn.disabled = false;
    setModalBusy(cancelTransferModal, false);
  }
});

cancelTransferCancelBtn.addEventListener('click', () => { closeModal(cancelTransferModal); });
cancelTransferModalBackdrop.addEventListener('click', () => { closeModal(cancelTransferModal); });
onModalCancel(cancelTransferModal, () => closeModal(cancelTransferModal));

async function loadAudit() {
  auditEntries = await apiCall('GET', `/raids/${raidId}/audit`, { token: getSessionToken() });
  renderAuditList();
}

async function changeBonusWeight(reserveId, delta) {
  try {
    await apiCall('PATCH', `/raids/${raidId}/reserves/${reserveId}/bonus`, {
      token: getSessionToken(),
      body: { delta }
    });
    await loadReserves();
    renderPlayersTable();
    renderItemsTable();
  } catch (err) {
    setStatus(`Помилка: ${err.message}`, 'error');
  }
}

async function removeReserve(reserve) {
  try {
    await apiCall('DELETE', `/raids/${raidId}/reserves/${reserve.id}`, { token: getSessionToken() });
    await loadReserves();
    renderPlayersTable();
    renderItemsTable();
    applySoftFormLockState();
    applyOfficerFormLockState();
  } catch (err) {
    setStatus(`Помилка: ${err.message}`, 'error');
  }
}

let copyLinkTooltipTimeout = null;

function showCopyLinkTooltip(text) {
  copyLinkTooltip.textContent = text;
  copyLinkTooltip.classList.add('is-visible');
  clearTimeout(copyLinkTooltipTimeout);
  copyLinkTooltipTimeout = setTimeout(() => copyLinkTooltip.classList.remove('is-visible'), 1800);
}

copyLinkBtn.addEventListener('click', async () => {
  try {
    // Markdown-посилання для Discord: там воно показується назвою рейду.
    // Квадратні дужки в назві екрануємо, щоб не зламати розмітку.
    const url = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(raidId)}`;
    const title = raid.title.replace(/[[\]]/g, '\\$&');
    await navigator.clipboard.writeText(`[${title}](${url})`);
    showCopyLinkTooltip('Скопійовано!');
  } catch {
    showCopyLinkTooltip('Не вдалося скопіювати');
  }
});

lockToggleBtn.addEventListener('click', async () => {
  try {
    raid = await apiCall('POST', `/raids/${raidId}/${raid.is_locked ? 'unlock' : 'lock'}`, { token: getSessionToken() });
    renderBanner();
  } catch (err) {
    showMessageModal(err.message);
  }
});

statusToggleBtn.addEventListener('click', async () => {
  const action = raid.status === 'completed' ? 'reactivate' : 'complete';
  try {
    raid = await apiCall('POST', `/raids/${raidId}/${action}`, { token: getSessionToken() });
    renderBanner();
    await loadOfficers();
    // Кнопки редагування в усіх вкладках залежать від статусу рейду.
    renderPlayersTable();
    renderItemsTable();
    renderPenaltiesTable();
    // Завершений рейд не опитується; відновлений — знову так.
    schedulePoll();
  } catch (err) {
    showMessageModal(err.message);
  }
});

hiddenReservesToggle.addEventListener('change', async () => {
  try {
    raid = await apiCall('POST', `/raids/${raidId}/toggle-hidden`, { token: getSessionToken() });
    renderBanner();
    await loadReserves();
    renderPlayersTable();
    renderItemsTable();
  } catch (err) {
    hiddenReservesToggle.checked = !hiddenReservesToggle.checked; // rollback
    showMessageModal(err.message);
  }
});

const TAB_PANES = { players: playersPane, items: itemsPane, signups: signupsPane, potions: potionsPane, audit: auditPane, penalties: penaltiesPane, officers: officersPane, settings: settingsPane, prizes: prizesPane };

// Телефон: вкладки в один рядок з прокруткою - активну підкручуємо у видиму
// зону (лише сам рядок вкладок, сторінка не зсувається).
function scrollActiveTabIntoView() {
  if (raidTabsList.scrollWidth <= raidTabsList.clientWidth) return;
  const active = raidTabsList.querySelector('.raid-tab--active');
  if (!active) return;
  const left = active.offsetLeft - raidTabsList.offsetLeft;
  const target = left - (raidTabsList.clientWidth - active.offsetWidth) / 2;
  raidTabsList.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
}

async function setActiveTab(tab) {
  activeTab = tab;
  raidTabs.forEach((btn) => btn.classList.toggle('raid-tab--active', btn.dataset.tab === tab));
  syncTabs(raidTabsList);
  scrollActiveTabIntoView();
  Object.entries(TAB_PANES).forEach(([key, el]) => { el.hidden = key !== tab; });
  if (tab === 'audit') await loadAudit();
  if (tab === 'penalties') await loadAndRenderPenalties();
  if (tab === 'potions') await loadPotionsTab();
  if (tab === 'signups') await loadSignups();
  if (tab === 'prizes') {
    // Анонс: статус умов гравця міг змінитись (вказав GS, засофтив).
    if (giveawayDraftAt && !isOfficerMode()) raidGiveaway?.refresh();
    await giveawayWinners?.refresh();
  }
  // #signups у URL (посилання з Discord) - лише для цієї вкладки.
  history.replaceState(null, '', tab === 'signups' ? '#signups' : location.pathname + location.search);
}

// ---- Попередній запис (scripts/raid-signups.js) ----
let signupsList = null;

function renderSignups() {
  if (!signupsList) return;
  renderSignupRoster(signupsRoot, {
    raid,
    signups: signupsList,
    officer: isOfficerMode(),
    myDiscordId: currentUser?.discordId,
    characters: signupCharacters,
    // Новий запис - новий гравець, тож і його персонажі.
    onChange: (list) => { signupsList = list; renderSignups(); loadSignupCharacters(); },
    // Прив'язка до Raid-Helper змінює рейд (rh_event_id) - перечитуємо його.
    onRaidChange: async () => { await loadRaid(); renderBanner(); renderSignups(); }
  });
}

// Персонажі записаних (GS, КД рейду) для підказки над записом. Дані гільдії
// (класи, очки) - для кольору й порядку. Помилка - підказка без таблиці.
let signupCharacters = null;

async function loadSignupCharacters() {
  try {
    const [chars] = await Promise.all([
      apiCall('GET', `/raids/${raidId}/signups/characters`, { token: getSessionToken() }),
      guessCharacterClassSpec('')
    ]);
    signupCharacters = chars;
    renderSignups();
  } catch (err) {
    console.error(err);
  }
}

async function loadSignups() {
  try {
    signupsList = await apiCall('GET', `/raids/${raidId}/signups`, { token: getSessionToken() });
    renderSignups();
    loadSignupCharacters();
  } catch (err) {
    console.error(err);
    signupsRoot.textContent = `Не вдалося завантажити запис: ${err.message}`;
  }
}

raidTabs.forEach((btn) => btn.addEventListener('click', () => setActiveTab(btn.dataset.tab)));
syncTabs(raidTabsList);

softPlayerNameInput.addEventListener('change', () => {
  if (softPlayerNameInput.value === ADD_CHARACTER_OPTION) {
    softPlayerNameInput.value = lastSoftPlayerName;
    openAddCharacterModal();
    return;
  }
  lastSoftPlayerName = softPlayerNameInput.value;
  localStorage.setItem(LS_CHAR_KEY, softPlayerNameInput.value);
  updateSoftPlayerNameColor();
  applySoftFormLockState();
});
softBoss.addEventListener('change', () => populateItemPicker(softItem, softItemTrigger, softItemList, softBoss.value));
assignBoss.addEventListener('change', () => populateItemPicker(assignItem, assignItemTrigger, assignItemList, assignBoss.value));
setupItemPickerToggle(softItemTrigger, softItemList);
setupItemPickerToggle(assignItemTrigger, assignItemList);
setupWeightToggle(softWeightToggle, softWeight);
setupWeightToggle(assignWeightToggle, assignWeight);
assignPlayerNameClear.addEventListener('click', () => {
  assignPlayerNameInput.value = '';
  assignPlayerNameInput.focus();
  applyOfficerFormLockState();
});
assignPlayerNameInput.addEventListener('input', () => applyOfficerFormLockState());
setupNameAutocomplete(assignPlayerNameInput, assignPlayerNameList);
setupUserSearchAutocomplete(addOfficerInput, addOfficerList, addOfficer);
potionsAddBtn.addEventListener('click', () => showPotionLogModal());
potionsClearBtn.addEventListener('click', () => setPotionLog(null));
potionsCdSetBtn.addEventListener('click', () => applyRaidCooldowns(true));
potionsCdClearBtn.addEventListener('click', () => applyRaidCooldowns(false));
potionsSoftedOnlyCheckbox.addEventListener('change', () => renderPotionLogTable(findPotionLogEntry(raid.potion_log_url)));
potionsHideHealTankCheckbox.addEventListener('change', () => renderPotionLogTable(findPotionLogEntry(raid.potion_log_url)));
potionLogConfirmBtn.addEventListener('click', () => {
  const raidUrl = potionLogSelect.value;
  closeModal(potionLogModal);
  if (raidUrl) setPotionLog(raidUrl);
});
potionLogCancelBtn.addEventListener('click', () => { closeModal(potionLogModal); });
potionLogModalBackdrop.addEventListener('click', () => { closeModal(potionLogModal); });

softForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const playerName = softPlayerNameInput.value.trim();
  const boss = softBoss.value;
  const itemId = Number(softItem.value);
  const weight = Number(softWeight.value);
  if (!playerName || !boss || !itemId) return;

  try {
    await apiCall('POST', `/raids/${raidId}/reserves`, { token: getSessionToken(), body: { playerName, itemId, boss, weight } });
    await Promise.all([loadReserves(), loadPenalties()]);
    renderPlayersTable();
    renderItemsTable();
    applySoftFormLockState();
    applyOfficerFormLockState();
    setStatus('Софт додано.', 'success');
  } catch (err) {
    // Саме цей запит міг перенести штраф зі Штрафбату в рейд (перший софт
    // гравця), тож перечитуємо штрафи й після відмови - інакше гравець не
    // побачить, звідки взявся зменшений ліміт.
    await loadPenalties();
    applySoftFormLockState();
    setStatus(`Помилка: ${err.message}`, 'error');
  }
});

officerAssignForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const playerName = assignPlayerNameInput.value.trim();
  const boss = assignBoss.value;
  const itemId = Number(assignItem.value);
  const weight = Number(assignWeight.value);
  if (!playerName || !boss || !itemId) return;

  try {
    await apiCall('POST', `/raids/${raidId}/officer/assign`, {
      token: getSessionToken(),
      body: { playerName, itemId, boss, weight }
    });
    await Promise.all([loadReserves(), loadPenalties()]);
    renderPlayersTable();
    renderItemsTable();
    applySoftFormLockState();
    applyOfficerFormLockState();
    setStatus(`Софт призначено гравцю ${playerName}.`, 'success');
  } catch (err) {
    await loadPenalties();
    applyOfficerFormLockState();
    setStatus(`Помилка: ${err.message}`, 'error');
  }
});

// Список босів у формах софту залежить від "Тільки Король-ліч".
function repopulateBossSelects() {
  populateBossSelect(softBoss);
  populateItemPicker(softItem, softItemTrigger, softItemList, softBoss.value);
  populateBossSelect(assignBoss);
  populateItemPicker(assignItem, assignItemTrigger, assignItemList, assignBoss.value);
}

async function saveRaidSettings(body) {
  const lkOnlyBefore = Boolean(raid.lk_only);
  try {
    raid = await apiCall('PATCH', `/raids/${raidId}`, { token: getSessionToken(), body });
    renderBanner();
    if (Boolean(raid.lk_only) !== lkOnlyBefore) {
      // Увімкнення могло видалити софти на сервері — одразу свіжі дані.
      await loadReserves();
      repopulateBossSelects();
      renderPlayersTable();
      renderItemsTable();
    }
    renderBanner();
    setStatus('Налаштування збережено.', 'success');
  } catch (err) {
    setStatus(`Помилка: ${err.message}`, 'error');
  }
}

let pendingSettingsBody = null;

function hideLkOnlyConfirm() {
  closeModal(lkOnlyConfirmModal);
  pendingSettingsBody = null;
}

lkOnlyConfirmBtn.addEventListener('click', async () => {
  if (!pendingSettingsBody) return;
  const body = pendingSettingsBody;
  lkOnlyConfirmBtn.disabled = true;
  setModalBusy(lkOnlyConfirmModal, true);
  try {
    await saveRaidSettings(body);
  } finally {
    lkOnlyConfirmBtn.disabled = false;
    setModalBusy(lkOnlyConfirmModal, false);
    hideLkOnlyConfirm();
  }
});
lkOnlyCancelBtn.addEventListener('click', hideLkOnlyConfirm);
lkOnlyConfirmBackdrop.addEventListener('click', hideLkOnlyConfirm);
onModalCancel(lkOnlyConfirmModal, hideLkOnlyConfirm);

settingsForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const title = settingsTitleInput.value.trim();
  const softLimitTotal = Number(settingsSoftLimitInput.value);
  if (!title || !Number.isInteger(softLimitTotal) || softLimitTotal < 1) return;

  const transferWeightLimit = Number(transferWeightLimitInput.value);
  const body = { title, softLimitTotal, transferWeightLimit, allowMountSofts: settingsAllowMountSoftsInput.checked };

  // Дата/час - лише якщо змінились (минулий рейд з незмінною датою має
  // зберігати інші налаштування). Перенести можна на сьогодні чи пізніше.
  const oldStart = raidStartIso(raid);
  const newDate = settingsDateInput.value;
  const newTime = settingsTimeInput.value;
  if (newDate && newTime && (newDate !== kyivDateKey(oldStart) || newTime !== kyivTimeKey(oldStart))) {
    if (newDate < kyivDateKey(new Date())) {
      setStatus('Помилка: не можна перенести рейд на минулий день.', 'error');
      return;
    }
    body.startsAt = kyivLocalToIso(newDate, newTime);
    // Дата в кінці назви ("... - 04.11.2026") переїжджає разом із рейдом,
    // якщо лідер назву вручну не міняв.
    const [y, m, d] = newDate.split('-');
    if (title === raid.title && /\s-\s\d{2}\.\d{2}\.\d{4}$/.test(title)) {
      body.title = title.replace(/\d{2}\.\d{2}\.\d{4}$/, `${d}.${m}.${y}`);
    }
  }

  if (raid.instance === 'ICC') {
    body.lkOnly = settingsLkOnlyInput.checked;
    if (body.lkOnly && !raid.lk_only) {
      const lkItemIds = lichKingItemIds();
      if (!lkItemIds.length) {
        setStatus('Помилка: не вдалося завантажити лут Короля-ліча.', 'error');
        return;
      }
      body.lkItemIds = lkItemIds;
      // Софти на предмети не з луту Ліча при ввімкненні видаляються —
      // попереджаємо, якщо такі є.
      const keep = new Set(lkItemIds);
      const toDelete = reserves.filter((r) => !keep.has(r.item_id)).length;
      if (toDelete) {
        pendingSettingsBody = body;
        lkOnlyConfirmTitle.textContent = `Тільки ${translateBoss(LICH_KING)}`;
        lkOnlyConfirmText.textContent = `Софти на предмети інших босів буде видалено (${toDelete}). Софти на предмети ${translateBoss(LICH_KING)} лишаться. Продовжити?`;
        openModal(lkOnlyConfirmModal);
        return;
      }
    }
  }

  await saveRaidSettings(body);
});

async function loadPenalties() {
  try {
    penaltiesList = await apiCall('GET', `/raids/${raidId}/penalties`, { token: getSessionToken() });
  } catch (err) {
    console.error(err);
    penaltiesList = [];
  }
}

async function loadAndRenderPenalties() {
  await loadPenalties();
  renderPenaltiesTable();
}

// ---- Штрафи: лише з шаблонів (сторінка Штрафбату), накопичуються ----

let penaltyTemplates = [];
let penaltyModalPlayer = null;

async function loadPenaltyTemplates() {
  try {
    penaltyTemplates = await apiCall('GET', '/penalty-templates', { token: getSessionToken() });
  } catch (err) {
    console.error(err);
  }
}

// Штраф міг зрізати вагу вже поставлених софтів (і бонуси отримувачів) —
// перечитуємо їх, щоб таблиці не показували стару вагу до наступного оновлення.
async function afterPenaltyChange(list) {
  penaltiesList = list;
  await loadReserves();
  renderPenaltiesTable();
  renderPlayersTable();
  renderItemsTable();
  applySoftFormLockState();
  applyOfficerFormLockState();
}

async function addPenalty(playerName, templateId, count) {
  const list = await apiCall('POST', `/raids/${raidId}/penalties`, {
    token: getSessionToken(),
    body: { playerName, templateId, count }
  });
  await afterPenaltyChange(list);
}

async function removePenalty(entryId) {
  try {
    const list = await apiCall('DELETE', `/raids/${raidId}/penalties/${entryId}`, { token: getSessionToken() });
    await afterPenaltyChange(list);
  } catch (err) {
    setStatus(`Помилка: ${err.message}`, 'error');
  }
}

async function openPenaltyModal(playerName) {
  await loadPenaltyTemplates();
  // Лише загальні шаблони й шаблони босів інстансу цього рейду.
  if (!fillPenaltyTemplateSelect(penaltyTemplateSelect, penaltyTemplates, raid.instance)) {
    showMessageModal('Немає шаблонів штрафів для цього інстансу. Їх створюють офіцери гільдії на сторінці "Штрафбат" → "Шаблони штрафів".');
    return;
  }
  penaltyModalPlayer = playerName;
  penaltyModalTitle.textContent = `Штраф: ${playerName}`;
  penaltyCountInput.value = '1';
  openModal(penaltyModal);
}

function closePenaltyModal() {
  closeModal(penaltyModal);
  penaltyModalPlayer = null;
}

penaltyConfirmBtn.addEventListener('click', async () => {
  if (!penaltyModalPlayer) return;
  const count = Number(penaltyCountInput.value);
  if (!Number.isInteger(count) || count < 1 || count > 10) {
    showMessageModal('Кількість — від 1 до 10');
    return;
  }
  penaltyConfirmBtn.disabled = true;
  setModalBusy(penaltyModal, true);
  try {
    await addPenalty(penaltyModalPlayer, Number(penaltyTemplateSelect.value), count);
    closePenaltyModal();
  } catch (err) {
    showMessageModal(`Не вдалося додати штраф: ${err.message}`);
  } finally {
    penaltyConfirmBtn.disabled = false;
    setModalBusy(penaltyModal, false);
  }
});
penaltyCancelBtn.addEventListener('click', closePenaltyModal);
penaltyModalBackdrop.addEventListener('click', closePenaltyModal);
onModalCancel(penaltyModal, closePenaltyModal);

function renderPenaltiesTable() {
  raidPenaltiesBody.innerHTML = '';

  // pending - відкладений штраф зі Штрафбату, який у цей рейд ще не
  // застосований. Він потрібен лише щоб погасити кнопки ваги в формі софту;
  // у таблиці офіцера показуємо лише вже застосовані штрафи.
  const rows = penaltiesList.filter((p) => !p.pending);

  if (!rows.length) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.textContent = "Ще немає учасників рейду.";
    tr.appendChild(td);
    raidPenaltiesBody.appendChild(tr);
    return;
  }

  const officerMode = isOfficerMode() && !isRaidCompleted();

  for (const { player_name, roll_penalty, soft_penalty, entries } of rows) {
    const tr = document.createElement('tr');

    const nameTd = document.createElement('td');
    const nameWrap = document.createElement('span');
    nameWrap.className = 'raid-player-name-cell';
    nameWrap.appendChild(createPlayerBadge(player_name));
    const nameEl = document.createElement('span');
    nameEl.style.color = classColorMap.get(player_name) || 'var(--color-text-faint)';
    nameEl.textContent = player_name;

    const ownerName = characterOwnerNames.get(player_name);
    if (ownerName) {
      nameEl.setAttribute('aria-label', ownerName);
      bindTooltip(nameEl);
    }

    nameWrap.appendChild(nameEl);
    nameTd.appendChild(nameWrap);
    tr.appendChild(nameTd);

    tr.appendChild(penaltyTotalCell(roll_penalty));
    tr.appendChild(penaltyTotalCell(soft_penalty));

    const listTd = document.createElement('td');
    const list = document.createElement('div');
    list.className = 'penalty-chip-list';
    (entries || []).forEach((entry) => list.appendChild(buildPenaltyChip(entry, officerMode ? () => removePenalty(entry.id) : null)));

    if (officerMode) {
      const donorTransfer = weightTransfers.find((t) => t.from_player === player_name);
      list.appendChild(buildPenaltyAddButton(
        () => openPenaltyModal(player_name),
        donorTransfer ? `Гравець передав свої софти ${donorTransfer.to_player} — штрафувати його не можна` : null
      ));
    } else if (!(entries || []).length) {
      const none = document.createElement('span');
      none.className = 'penalty-value--none';
      none.textContent = '—';
      list.appendChild(none);
    }

    listTd.appendChild(list);
    tr.appendChild(listTd);
    raidPenaltiesBody.appendChild(tr);
  }
}

transferConfirmBtn.addEventListener('click', async () => {
  const toPlayer = transferToPlayerInput.value.trim();
  const fromPlayer = softPlayerNameInput.value;
  if (!fromPlayer) return;
  if (!toPlayer) {
    showMessageModal("Вкажи ім'я гравця, якому передаєш софти");
    return;
  }
  if (transferTakenNamesLower().has(toPlayer.toLocaleLowerCase('uk'))) {
    showMessageModal(`${toPlayer} не може отримати софти: це твій персонаж або він уже бере участь у передачі`);
    return;
  }

  transferConfirmBtn.disabled = true;
  setModalBusy(transferModal, true);
  try {
    await apiCall('POST', `/raids/${raidId}/transfers`, {
      token: getSessionToken(),
      body: { fromPlayer, toPlayer }
    });
    closeModal(transferModal);
    await loadTransfers();
    await loadReserves();
    renderPlayersTable();
    renderItemsTable();
    applySoftFormLockState();
  } catch (err) {
    showMessageModal(err.message);
  } finally {
    transferConfirmBtn.disabled = false;
    setModalBusy(transferModal, false);
  }
});

transferCancelModalBtn.addEventListener('click', () => { closeModal(transferModal); });
transferModalBackdrop.addEventListener('click', () => { closeModal(transferModal); });
onModalCancel(transferModal, () => closeModal(transferModal));
transferWeightBtn.addEventListener('click', () => showTransferModal());
settingsSoftLimitInput.addEventListener('input', syncTransferLimitOptions);
setupNameAutocomplete(transferToPlayerInput, transferToPlayerList, transferCandidateNames);
transferToPlayerClear.addEventListener('click', () => {
  transferToPlayerInput.value = '';
  transferToPlayerInput.focus();
});

// Офіцер може дати гравцю від 1 до 5 бонусних софтів (те саме обмеження
// у воркері, bonus-grants.js).
const MAX_BONUS_GRANT = 5;

function showBonusGrantModal() {
  const names = [...getPlayersWithSoftsSet()].sort((a, b) => a.localeCompare(b, 'uk'));
  const grantAmounts = new Map(bonusGrants.map((g) => [g.player_name, g.amount ?? 1]));

  bonusGrantTableBody.innerHTML = '';
  names.forEach((name) => {
    const tr = document.createElement('tr');

    // Чекбокс біля імені; клік по імені теж перемикає його.
    const nameTd = document.createElement('td');
    const label = document.createElement('label');
    label.className = 'raid-bonus-grant-name';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.dataset.player = name;
    checkbox.checked = grantAmounts.has(name);
    const nameSpan = document.createElement('span');
    nameSpan.textContent = name;
    nameSpan.style.color = classColorMap.get(name) || 'var(--color-text-faint)';
    label.append(checkbox, nameSpan);
    nameTd.appendChild(label);

    const amountTd = document.createElement('td');
    const amountSelect = document.createElement('select');
    amountSelect.className = 'raid-bonus-grant-amount';
    amountSelect.dataset.player = name;
    amountSelect.setAttribute('aria-label', `Бонусний софт від офіцера для ${name}`);
    for (let n = 1; n <= MAX_BONUS_GRANT; n++) {
      amountSelect.appendChild(new Option(String(n), String(n)));
    }
    amountSelect.value = String(grantAmounts.get(name) ?? 1);
    amountSelect.disabled = !checkbox.checked;
    amountTd.appendChild(amountSelect);

    // Щойно поставили чекбокс — одразу 1; зняли — кількість неактивна.
    checkbox.addEventListener('change', () => {
      amountSelect.disabled = !checkbox.checked;
      if (checkbox.checked) amountSelect.value = '1';
    });

    tr.append(nameTd, amountTd);
    bonusGrantTableBody.appendChild(tr);
  });

  openModal(bonusGrantModal);
}

bonusGrantOpenBtn.addEventListener('click', () => showBonusGrantModal());

bonusGrantSaveBtn.addEventListener('click', async () => {
  const grantAmounts = new Map(bonusGrants.map((g) => [g.player_name, g.amount ?? 1]));
  const checked = new Map(
    [...bonusGrantTableBody.querySelectorAll('input[type="checkbox"]')]
      .filter((cb) => cb.checked)
      .map((cb) => [cb.dataset.player, Number(cb.closest('tr').querySelector('.raid-bonus-grant-amount').value)])
  );

  // Нові й змінені — POST (воркер сам створює або оновлює), зняті — DELETE.
  const toGrant = [...checked].filter(([name, amount]) => grantAmounts.get(name) !== amount);
  const toRevoke = [...grantAmounts.keys()].filter((name) => !checked.has(name));

  bonusGrantSaveBtn.disabled = true;
  setModalBusy(bonusGrantModal, true);
  try {
    await Promise.all([
      ...toGrant.map(([playerName, amount]) => apiCall('POST', `/raids/${raidId}/bonus-grants`, {
        token: getSessionToken(),
        body: { playerName, amount }
      })),
      ...toRevoke.map((playerName) => apiCall('DELETE', `/raids/${raidId}/bonus-grants/${encodeURIComponent(playerName)}`, {
        token: getSessionToken()
      }))
    ]);
    await loadBonusGrants();
    await loadReserves();
    renderPlayersTable();
    renderItemsTable();
    applySoftFormLockState();
    closeModal(bonusGrantModal);
    setStatus('Бонусний софт оновлено.', 'success');
  } catch (err) {
    await loadBonusGrants();
    setStatus(`Помилка: ${err.message}`, 'error');
  } finally {
    bonusGrantSaveBtn.disabled = false;
    setModalBusy(bonusGrantModal, false);
  }
});

bonusGrantCancelBtn.addEventListener('click', () => { closeModal(bonusGrantModal); });
bonusGrantModalBackdrop.addEventListener('click', () => { closeModal(bonusGrantModal); });
onModalCancel(bonusGrantModal, () => closeModal(bonusGrantModal));

async function init() {
  raidId = new URLSearchParams(window.location.search).get('id');
  if (!raidId) {
    setStatus('Не вказано id рейду.', 'error');
    return;
  }

  loginGateBtn.href = discordLoginUrl();
  currentUser = await fetchCurrentUser();

  if (!currentUser) {
    loginGate.hidden = false;
    return;
  }

  // personal-stats.json (~3.4 МБ) на цій сторінці потрібен лише для
  // некритичних речей (лінки на імена, вкладка "Поти") - не блокуємо ним
  // рендер, вантажимо у фоні (ensurePersonalStatsLoaded сама доре-рендерить
  // таблиці, коли дані прийдуть).
  ensurePersonalStatsLoaded();

  // Усі незалежні запити цієї сторінки запускаємо одночасно замість await
  // одне за одним - раніше це були ~9 послідовних round-trip'ів до Worker'а.
  // Кожен fetch/apiCall стартує одразу (до першого await всередині нього),
  // тож просте оголошення змінних тут вже паралелить мережеві виклики;
  // await нижче лише чекає на вже запущені запити в потрібному порядку.
  const staticDataPromise = Promise.all([
    fetchSiteData('/data/raid-items.json'),
    fetchSiteData('/data/players.json'),
    fetch(apiUrl('/characters/owners')).catch(() => null),
    fetchSiteData('/data/guild-data.json').catch(() => null),
    fetchSiteData('/data/honor-board.json').catch(() => null),
    loadItemIconData(),
    fetchManualCharacterClasses()
  ]);

  let raidError = null;
  const snapshotPromise = loadSnapshot().catch((err) => { raidError = err; return null; });
  const penaltiesPromise = loadPenalties();
  const myCharactersPromise = apiCall('GET', '/auth/me/characters', { token: getSessionToken() })
    .catch((err) => { console.error(err); return null; });

  try {
    const [itemsRes, playersRes, ownersRes, guildDataRes, honorBoardRes, , manualClasses] = await staticDataPromise;
    itemsCatalog = await itemsRes.json();
    if (playersRes.ok) {
      const players = await playersRes.json();
      guildMemberNames = new Set(players.map((p) => p.name));
      setGuildMemberNamesSorted(players);
    }
    if (ownersRes?.ok) {
      characterOwnerNames = new Map(Object.entries(await ownersRes.json()));
    }
    if (guildDataRes?.ok) {
      const guildData = await guildDataRes.json();
      classColorMap = buildClassColorMap(guildData.rows || []);
      guildRankByNameSpec = new Map(
        (guildData.rows || []).map((row) => [`${row.name}::${row.spec}`, row])
      );
    }
    if (honorBoardRes?.ok) {
      honorBoard = await honorBoardRes.json();
    }
    // Класи з профілю - для персонажів, яких ще немає в логах.
    addManualClassColors(classColorMap, manualClasses);
  } catch (err) {
    console.error(err);
  }

  const officers = await snapshotPromise;
  if (raidError) {
    setStatus(`Рейд не знайдено: ${raidError.message}`, 'error');
    return;
  }

  applyOfficers(officers);
  renderBanner();
  renderBenchmarkPanel(); // і видимість офіцерської панелі
  raidGiveaway = initRaidGiveaway({
    raidId,
    isOfficer: isOfficerMode,
    isRaidCompleted,
    withSofts: raidHasSofts(raid),
    isEvent: isEventRaid(raid),
    bannerEl: document.getElementById('giveawayBanner'),
    settingsEl: document.getElementById('giveawaySettings'),
    upcomingEl: document.getElementById('giveawayUpcoming'),
    onResultsChange: () => giveawayWinners?.refresh(),
    onUpcomingChange: () => renderBenchmarkPanel()
  });
  raidGiveaway.onSnapshot(giveawaySummary);
  raidGiveaway.onDraftStamp(giveawayDraftAt);
  giveawayWinners = initGiveawayWinners({
    raidId,
    containerEl: document.getElementById('giveawayWinners'),
    onCount: (n) => { giveawayWinnersCount = n; syncPrizesTab(); }
  });
  giveawayWinners.refresh();
  renderBenchmarkPanel();

  populateBossSelect(softBoss);
  populateItemPicker(softItem, softItemTrigger, softItemList, softBoss.value);
  populateBossSelect(assignBoss);
  populateItemPicker(assignItem, assignItemTrigger, assignItemList, assignBoss.value);

  myCharacters = (await myCharactersPromise) || [];
  populateMyCharacters();

  await penaltiesPromise;
  renderPlayersTable();
  renderItemsTable();

  raidContent.hidden = false;
  // Спрощений рейд (не ЦЛК/РС): без софтів, передачі, штрафів і логу - усе це
  // ховає CSS за класом .raid-content--simple (style.css).
  raidContent.classList.toggle('raid-content--simple', !raidHasSofts(raid));
  // Подія (Різдвяна Лудоманія): як спрощений рейд, але інфо-панель з
  // умовами розіграшу лишається (style.css: .raid-content--event).
  raidContent.classList.toggle('raid-content--event', isEventRaid(raid));
  setStatus('');
  initialRenderDone = true;

  // Запам'ятовуємо стан бонусів на момент відкриття сторінки: те, що вже
  // було до приходу гравця, не є новою подією і звучати не має.
  syncNotificationState();

  // Без персонажів у профілі софтити неможливо - пропонуємо додати одразу
  // тут, щоразу, поки їх нема. Для завершеного рейду сенсу нема: софтити там
  // уже пізно.
  if (!myCharacters.length && !isRaidCompleted() && raidHasSofts(raid)) openAddCharacterModal({ firstCharacter: true });

  // Посилання з Discord веде одразу на "Попередній запис"; у спрощеному
  // рейді інших вкладок про гравців і предмети немає - він завжди перший.
  if (location.hash === '#signups' || !raidHasSofts(raid)) setActiveTab('signups');

  schedulePoll();
  setInterval(checkSiteUpdate, SITE_UPDATE_CHECK_MS);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkSiteUpdate();
  });
  document.addEventListener('visibilitychange', () => {
    // Сховали вкладку — переходимо на рідкий інтервал; повернулись — одразу
    // свіжі дані, далі знову кожні 20 с.
    if (document.hidden) {
      hiddenSince = Date.now();
      schedulePoll();
      return;
    }
    hiddenSince = null;
    if (isRaidCompleted()) return;
    pollRaid().finally(schedulePoll);
  });
}

// Новий деплой сайту: сторінка, відкрита до нього, тримає старі скрипти, що
// можуть не порозумітися з новим воркером. Раз на 2 хв звіряємо версії
// скриптів/стилів (?v=N) зі свіжим HTML цієї сторінки на GitHub Pages (не
// воркер - ліміт запитів Cloudflare не витрачається) і, якщо вони новіші,
// перезавантажуємо - але не посеред розіграшу, модалки чи введення тексту.
const SITE_UPDATE_CHECK_MS = 2 * 60 * 1000;
let siteUpdateChecking = false;

function assetVersions(doc) {
  // [data-lazy-asset] - підвантажені скриптом (зимовий режим, background.js),
  // у HTML їх нема, тож без винятку сторінка перезавантажувалась би щоразу.
  return [...doc.querySelectorAll('script[src*="?v="]:not([data-lazy-asset]), link[rel="stylesheet"][href*="?v="]:not([data-lazy-asset])')]
    .map((el) => el.getAttribute('src') || el.getAttribute('href'))
    .sort()
    .join('|');
}

async function checkSiteUpdate() {
  if (document.hidden || siteUpdateChecking) return;
  siteUpdateChecking = true;
  try {
    const res = await fetch(location.pathname, { cache: 'no-store' });
    if (!res.ok) return;
    const fresh = new DOMParser().parseFromString(await res.text(), 'text/html');
    const freshVersions = assetVersions(fresh);
    if (!freshVersions || freshVersions === assetVersions(document)) return;
    const busy = raidGiveaway?.isBusy()
      || document.querySelector('dialog[open]')
      || document.activeElement?.matches('input, textarea, select');
    if (!busy) location.reload();
  } catch {
    // Мережа впала - перевіримо наступного разу.
  } finally {
    siteUpdateChecking = false;
  }
}

// Автооновлення сторінки рейду. Активна вкладка — кожні 20 с. У фоні — раз
// на хвилину: гравець у грі, сайт у фоновій вкладці, і звук про передачу чи
// бонусний софт усе одно має прийти (хоч і з затримкою до хвилини). Забута
// фонова вкладка (понад 4 год) і завершений рейд не опитуються зовсім —
// повернення у вкладку одразу оновлює дані й відновлює опитування.
const POLL_VISIBLE_MS = 20000;
const POLL_HIDDEN_MS = 60000;
const POLL_HIDDEN_MAX_MS = 4 * 60 * 60 * 1000;
let pollTimer = null;
let pollInFlight = false;
let hiddenSince = document.hidden ? Date.now() : null;

function schedulePoll() {
  clearTimeout(pollTimer);
  if (isRaidCompleted()) return;
  if (document.hidden && hiddenSince !== null && Date.now() - hiddenSince >= POLL_HIDDEN_MAX_MS) return;
  pollTimer = setTimeout(async () => {
    await pollRaid();
    schedulePoll();
  }, document.hidden ? POLL_HIDDEN_MS : POLL_VISIBLE_MS);
}

async function pollRaid() {
  // Повернення у вкладку посеред запланованого оновлення — не дублюємо запит.
  if (pollInFlight) return;
  pollInFlight = true;
  try {
    const lkOnlyBefore = Boolean(raid.lk_only);
    const updatedBefore = raid.updated_at;
    const startsBefore = raid.starts_at;
    applyOfficers(await loadSnapshot());
    // Лідер перемкнув "Тільки Король-ліч" — оновлюємо список босів у формах.
    if (Boolean(raid.lk_only) !== lkOnlyBefore) repopulateBossSelects();
    // Штрафи в snapshot не входять (зайві читання D1): воркер оновлює
    // raids.updated_at при кожній зміні штрафів — тоді й перечитуємо, на якій
    // би вкладці не був гравець (мінуси біля імен у "Гравцях"/"Предметах",
    // ліміт ваги у формі софту).
    const penaltiesChanged = raid.updated_at !== updatedBefore;
    if (penaltiesChanged) await loadPenalties();
    checkNotifications();
    renderBanner();
    renderPlayersTable();
    renderItemsTable();
    applySoftFormLockState();
    // Лідер переніс рейд - офіцерська форма теж мусить закритись/відкритись.
    if (penaltiesChanged || raid.starts_at !== startsBefore) applyOfficerFormLockState();
    // Дані окремих вкладок — лише коли їх видно: у фоні вистачає snapshot.
    if (document.hidden) return;
    if (activeTab === 'audit') await loadAudit();
    // Штрафи: перебудовує весь tbody, тож пропускаємо, поки офіцер
    // тримає фокус усередині таблиці - інакше поллінг зніс би фокус.
    if (activeTab === 'penalties' && !raidPenaltiesBody.contains(document.activeElement)) {
      if (penaltiesChanged) renderPenaltiesTable();
      else await loadAndRenderPenalties();
    }
    if (activeTab === 'potions') await loadPotionsTab();
    // Будь-яка зміна запису торкає raids.updated_at; інакше лише оновлюємо
    // відлік і стан "запис закрито" в шапці.
    // Рейд прив'язаний до Raid-Helper: раз на хвилину перечитуємо - запит сам
    // підтягує свіже з Discord (воркер не частіше раз на хвилину).
    if (activeTab === 'signups') {
      const rhStale = raid.rh_event_id && raid.status !== 'completed'
        && (!raid.rh_synced_at || Date.now() - Date.parse(raid.rh_synced_at) >= 60000);
      if (penaltiesChanged || rhStale) await loadSignups();
      else renderSignups();
    }
  } catch (err) {
    console.error(err);
  } finally {
    pollInFlight = false;
  }
}

init();
