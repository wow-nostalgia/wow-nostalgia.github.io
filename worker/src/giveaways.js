// Розіграш призів у рейді.
//
// Офіцер рейду запускає розіграш: список призів (кожен - окремий раунд),
// умови участі й тривалість раунду. Гравці, що пройшли умови, тиснуть
// "Кинути" - число 1-100 кидає сервер (crypto), клієнт лише анімує. Найвищий
// рол у раунді виграє приз; нічия на першому місці - приховане перекидання
// між тими, хто зрівнявся (як у WoW). Один гравець може виграти кілька
// призів.
//
// Окремого таймера немає: раунд закривається першим запитом після ends_at
// (advanceGiveaway), тому всі переходи - умовні UPDATE ... WHERE status = ?,
// і паралельні запити не визначать двох переможців.

import { HttpError, jsonResponse, readJson } from './util.js';
import { insertAudit, getUserDisplayName } from './db.js';
import { isRaidOfficer, requireRaidOfficer } from './auth.js';
import { GIVEAWAY_PRIZE_CATEGORIES, GIVEAWAY_PRIZES_BY_ID } from './giveaway-prizes.js';
import { isEventRaid } from './instances.js';

export const GIVEAWAY_ROUND_SECONDS = [20, 30];
// Відлік до старту раунду (анонс). Про новий розіграш сторінка дізнається
// зі snapshot (раз на 20 с), тож хто відкрив її раніше, може побачити
// перший раунд уже після старту - так вирішено (2026-11-15).
const FIRST_ROUND_LEAD_MS = 10000;
const NEXT_ROUND_LEAD_MS = 10000;
const MAX_ROUNDS = 50;
const MAX_QUANTITY = 100;
const MAX_GOLD = 10000;
const CRITERIA_KEYS = ['signup', 'gearScore', 'softs', 'noPenalties', 'guildMember', 'winLimit'];
// Умова guildMember: персонаж профілю в гільдії, або легіонер із
// LEGION_MIN_RAIDS+ рейдами (логи гільдії) за LEGION_PERIOD_DAYS днів.
const LEGION_MIN_RAIDS = 10;
const LEGION_PERIOD_DAYS = 182;
// Список гільдії й склади рейдів - статичні дані сайту (оновлює скрапер).
const SITE_DATA_URL = 'https://wow-nostalgia.github.io/data';
const GUILD_DATA_TTL_MS = 3600 * 1000;
// Раунд справді розігрували (для r - raid_giveaway_rounds, g - raid_giveaways):
// не "void" лота, до якого черга не дійшла (раунд не почався) чи який
// перервало дострокове скасування розіграшу.
const PLAYED_ROUND_SQL = `NOT (r.status = 'void' AND (r.starts_at IS NULL
  OR (g.status = 'cancelled' AND g.finished_at IS NOT NULL AND r.ends_at > g.finished_at)))`;

function nowIso(ms = Date.now()) {
  return new Date(ms).toISOString();
}

// Рівномірне 1..100 без зсуву по модулю.
function rollD100() {
  const limit = Math.floor(0x100000000 / 100) * 100;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return (buf[0] % 100) + 1;
}

function lower(name) {
  return String(name || '').toLocaleLowerCase('uk');
}

// ---------- читання ----------

async function getLatestGiveaway(db, raidId) {
  return db.prepare('SELECT * FROM raid_giveaways WHERE raid_id = ? ORDER BY id DESC LIMIT 1').bind(raidId).first();
}

async function getGiveaway(db, raidId, giveawayId) {
  return db.prepare('SELECT * FROM raid_giveaways WHERE raid_id = ? AND id = ?').bind(raidId, giveawayId).first();
}

async function listRounds(db, giveawayId) {
  const { results } = await db
    .prepare('SELECT * FROM raid_giveaway_rounds WHERE giveaway_id = ? ORDER BY position ASC, id ASC')
    .bind(giveawayId)
    .all();
  return results;
}

async function listRolls(db, giveawayId) {
  const { results } = await db
    .prepare(
      // Через IN, а не JOIN: інакше SQLite сканує всю таблицю ролів, а це
      // опитується кожні кілька секунд (денний ліміт читань D1).
      `SELECT * FROM raid_giveaway_rolls
       WHERE round_id IN (SELECT id FROM raid_giveaway_rounds WHERE giveaway_id = ?)
       ORDER BY created_at ASC`
    )
    .bind(giveawayId)
    .all();
  return results;
}

// Для snapshot сторінки рейду: лише id, статус і час зміни результатів
// останнього розіграшу - щоб сторінка знала, коли перечитати його й коли
// вмикати часте оновлення.
export async function getGiveawaySummary(db, raidId) {
  const row = await db
    .prepare('SELECT id, status, changed_at FROM raid_giveaways WHERE raid_id = ? ORDER BY id DESC LIMIT 1')
    .bind(raidId)
    .first();
  return row ? { id: row.id, status: row.status, changedAt: row.changed_at } : null;
}

// Результати вже зіграного раунду змінились (видача, передача, перекидання) -
// статус розіграшу при цьому може лишитись тим самим.
function touchGiveawayStatement(db, giveawayId) {
  return db.prepare('UPDATE raid_giveaways SET changed_at = ? WHERE id = ?').bind(nowIso(), giveawayId);
}

// Умови події (isEventRaid), поки офіцер ще не почав формувати призи.
const EVENT_DEFAULT_CRITERIA = { signup: true, gearScore: false, softs: false, noPenalties: false, guildMember: true, winLimit: true };

// Чернетка розіграшу. Подія, де розіграшу ще не було, без чернетки має
// "віртуальну" - умови за замовчуванням без призів: її анонс з умовами
// стоїть на сторінці події з моменту створення (замість інфо-картки).
async function getDraftRow(db, raid) {
  const row = await db.prepare('SELECT * FROM raid_giveaway_drafts WHERE raid_id = ?').bind(raid.id).first();
  if (row || !isEventRaid(raid) || raid.status === 'completed') return row;
  if (await getGiveawaySummary(db, raid.id)) return null;
  return { prizes: '[]', criteria: JSON.stringify(EVENT_DEFAULT_CRITERIA), updated_at: raid.created_at };
}

// Для snapshot: час останньої зміни чернетки або null - сторінка показує
// позначку "розіграш скоро" і перечитує умови, коли час змінився.
export async function getGiveawayDraftStamp(db, raid) {
  const row = await getDraftRow(db, raid);
  return row ? row.updated_at : null;
}

// ---------- перехід раундів ----------

// Закриває раунд, що вже скінчився: переможець - найвищий рол; нічия на
// першому місці - перекидання (tie_roll) між тими, хто зрівнявся, доки не
// буде одного найвищого. Ніхто не кинув - раунд "void".
async function resolveRound(db, round) {
  const { results: rolls } = await db
    .prepare('SELECT * FROM raid_giveaway_rolls WHERE round_id = ?')
    .bind(round.id)
    .all();
  if (!rolls.length) {
    await db.prepare("UPDATE raid_giveaway_rounds SET status = 'void' WHERE id = ? AND status = 'active'").bind(round.id).run();
    return;
  }
  const top = Math.max(...rolls.map((r) => r.roll));
  const { winner, tieRolls } = breakTie(rolls.filter((r) => r.roll === top));
  const { meta } = await db
    .prepare(
      `UPDATE raid_giveaway_rounds SET status = 'done', winner_discord_id = ?, winner_name = ?, winner_roll = ?
       WHERE id = ? AND status = 'active'`
    )
    .bind(winner.discord_id, winner.player_name, winner.roll, round.id)
    .run();
  // Інший запит уже закрив раунд - його перекидання й лишаються.
  if (!meta.changes || !tieRolls.size) return;
  await db.batch(tieRollUpdates(db, round.id, tieRolls));
}

// Перекидання між тими, хто зрівнявся, доки не лишиться один. tieRolls:
// discord_id -> { value, step } - останнє число гравця і номер перекидання,
// до якого він дійшов (потрібен для черги передачі призу).
function breakTie(contenders) {
  const tieRolls = new Map();
  let left = contenders;
  let step = contenders[0].tie_step || 0;
  while (left.length > 1) {
    step += 1;
    left.forEach((r) => tieRolls.set(r.discord_id, { value: rollD100(), step }));
    const best = Math.max(...left.map((r) => tieRolls.get(r.discord_id).value));
    left = left.filter((r) => tieRolls.get(r.discord_id).value === best);
  }
  return { winner: left[0], tieRolls };
}

function tieRollUpdates(db, roundId, tieRolls) {
  return [...tieRolls].map(([discordId, { value, step }]) =>
    db.prepare('UPDATE raid_giveaway_rolls SET tie_roll = ?, tie_step = ? WHERE round_id = ? AND discord_id = ?')
      .bind(value, step, roundId, discordId));
}

// Черга претендентів: перший рол, далі - як далеко дійшов у перекиданнях,
// далі - число перекидання. 0 - порядок між двома ще не визначений.
function compareRolls(a, b) {
  return b.roll - a.roll || (b.tie_step ?? 0) - (a.tie_step ?? 0) || (b.tie_roll ?? 0) - (a.tie_roll ?? 0);
}

// Хто наступний отримає приз, якщо переможець відмовиться: ще не відмовлявся
// і (якщо розіграш з лімітом) не вибрав ліміт виграшів. Кілька - рівні між
// собою (вирішить перекидання).
function nextContenders(round, rolls, wins, winLimit) {
  const left = rolls
    .filter((x) => x.round_id === round.id && !x.declined && x.discord_id !== round.winner_discord_id
      && !(winLimit && (wins.get(x.discord_id) || 0) >= GIVEAWAY_MAX_WINS))
    .sort(compareRolls);
  return left.filter((x) => !compareRolls(left[0], x));
}

// discord_id -> скільки лотів виграно в рейді (як countRaidWins, для всіх).
async function raidWinCounts(db, raidId) {
  const { results } = await db
    .prepare(
      `SELECT r.winner_discord_id AS id, COUNT(*) AS wins
       FROM raid_giveaway_rounds r JOIN raid_giveaways g ON g.id = r.giveaway_id
       WHERE g.raid_id = ? AND r.status = 'done' GROUP BY r.winner_discord_id`
    )
    .bind(raidId)
    .all();
  return new Map(results.map((r) => [r.id, r.wins]));
}

// Доводить розіграш до поточного моменту: закриває раунд, що скінчився,
// стартує перший раунд, завершує розіграш, коли раундів не лишилось.
// Кожен наступний раунд стартує лише з дії офіцера (startNextRound):
// позначка "видано" або кнопка "Наступний раунд". Повертає актуальні раунди.
async function advanceGiveaway(db, giveaway) {
  if (giveaway.status !== 'active') return listRounds(db, giveaway.id);
  const now = Date.now();
  let rounds = await listRounds(db, giveaway.id);
  const active = rounds.find((r) => r.status === 'active');
  if (active) {
    if (now < Date.parse(active.ends_at)) return rounds;
    await resolveRound(db, active);
    rounds = await listRounds(db, giveaway.id);
  }
  if (!rounds.some((r) => r.status === 'pending')) {
    await db
      .prepare("UPDATE raid_giveaways SET status = 'finished', finished_at = ? WHERE id = ? AND status = 'active'")
      .bind(nowIso(now), giveaway.id)
      .run();
    giveaway.status = 'finished';
    return listRounds(db, giveaway.id);
  }
  // Перший раунд - сам, після відліку від старту розіграшу.
  if (!rounds.some((r) => r.starts_at)) {
    await startNextRound(db, giveaway, FIRST_ROUND_LEAD_MS);
    return listRounds(db, giveaway.id);
  }
  return rounds;
}

// Ставить наступний раунд черги (статус active, старт через leadMs - до
// нього гравці бачать відлік), якщо зараз жоден не йде. Умова в самому
// UPDATE - паралельні запити не запустять двох раундів.
async function startNextRound(db, giveaway, leadMs = NEXT_ROUND_LEAD_MS) {
  const startMs = Date.now() + leadMs;
  await db
    .prepare(
      `UPDATE raid_giveaway_rounds SET status = 'active', starts_at = ?, ends_at = ?
       WHERE id = (SELECT id FROM raid_giveaway_rounds WHERE giveaway_id = ? AND status = 'pending'
                   ORDER BY position ASC, id ASC LIMIT 1)
         AND status = 'pending'
         AND NOT EXISTS (SELECT 1 FROM raid_giveaway_rounds WHERE giveaway_id = ? AND status = 'active')`
    )
    .bind(nowIso(startMs), nowIso(startMs + giveaway.round_seconds * 1000), giveaway.id, giveaway.id)
    .run();
}

// Розіграш чекає офіцера: раунд не йде, а в черзі ще є призи.
function isWaitingForOfficer(giveaway, rounds) {
  return giveaway.status === 'active'
    && !rounds.some((r) => r.status === 'active')
    && rounds.some((r) => r.status === 'pending');
}

// ---------- умови участі ----------

// winLimit (ліміт виграшів за рейд) увімкнений, доки його явно не зняли:
// у старих розіграшах і чернетках цього ключа немає, а ліміт тоді діяв.
function criterionValue(source, key) {
  return key === 'winLimit' ? source[key] !== false : source[key] === true;
}

function parseCriteria(json) {
  try {
    const c = JSON.parse(json);
    return Object.fromEntries(CRITERIA_KEYS.map((k) => [k, criterionValue(c, k)]));
  } catch {
    return Object.fromEntries(CRITERIA_KEYS.map((k) => [k, true]));
  }
}

// Персонаж, яким гравець іде саме в цей рейд: із запису в рейд, інакше той,
// на кого стоять його софти. null - у рейді персонажа не знайдено.
async function raidCharacterName(db, raidId, discordId) {
  const row = await db
    .prepare(
      `SELECT COALESCE(
         (SELECT character_name FROM raid_signups
          WHERE raid_id = ?1 AND discord_id = ?2 AND character_name IS NOT NULL AND character_name <> ''),
         (SELECT s.player_name FROM soft_reserves s
          WHERE s.raid_id = ?1 AND (s.discord_id = ?2 OR EXISTS (
            SELECT 1 FROM user_characters c WHERE c.discord_id = ?2 AND lower(c.character_name) = lower(s.player_name)))
          ORDER BY s.rowid LIMIT 1)
       ) AS name`
    )
    .bind(raidId, discordId)
    .first();
  return row?.name || null;
}

// Гільдія з даних сайту: members - імена гільдійців, raids - [{ time, names }]
// з логів потів (data/potion-stats.json - там усі учасники рейду, а в
// raid-rosters.json склади неповні, частина порожня; дата - з адреси логу
// uwu-logs .../reports/YY-MM-DD--...; кожен лог один раз, навіть якщо адреса
// записана з / і без; рейд, який uwu-logs розбив на кілька логів, уже злитий
// у potion-stats.json за data/raid-log-merges.json, тож лог = рейд; кілька
// логів за одну дату - різні рейди), canon - ім'я з урахуванням перейменувань
// (data/character-aliases.json). Імена - у нижньому регістрі. Кеш у пам'яті
// ізоляту на годину: дані оновлюються раз на добу.
let guildDataCache = null;

const normLogUrl = (u) => String(u || '').trim().replace(/\/+$/, '').toLowerCase();

async function fetchSiteJson(name) {
  const res = await fetch(`${SITE_DATA_URL}/${name}`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return res.json();
}

async function loadGuildData() {
  if (guildDataCache && Date.now() - guildDataCache.at < GUILD_DATA_TTL_MS) return guildDataCache;
  const [players, logs, aliases] = await Promise.all([
    fetchSiteJson('players.json'),
    fetchSiteJson('potion-stats.json'),
    fetchSiteJson('character-aliases.json').catch(() => ({}))
  ]);
  const aliasMap = new Map(Object.entries(aliases || {})
    .filter(([, v]) => v && v.canonical)
    .map(([from, v]) => [lower(from), lower(v.canonical)]));
  const canon = (name) => aliasMap.get(lower(name)) || lower(name);
  const raids = [];
  const seen = new Set();
  for (const r of logs || []) {
    const m = /\/reports\/(\d{2})-(\d{2})-(\d{2})--/.exec(r.raidUrl || '');
    const key = normLogUrl(r.raidUrl);
    if (r.error || !m || seen.has(key)) continue;
    seen.add(key);
    raids.push({ url: r.raidUrl, time: Date.UTC(2000 + Number(m[1]), Number(m[2]) - 1, Number(m[3])), names: new Set((r.players || []).map((p) => canon(p.name))) });
  }
  guildDataCache = { at: Date.now(), members: new Set((players || []).map((p) => canon(p.name))), raids, canon };
  return guildDataCache;
}

// Рейди (логи гільдії), де був хоч один персонаж профілю, і чи профіль у
// гільдії. Спільне для умови guildMember і вкладки "Мої рейди" в профілі -
// щоб числа там і там збігалися. characters - імена з профілю, що були в рейді.
async function findProfileRaids(characterNames) {
  const data = await loadGuildData();
  const own = new Map(characterNames.map((n) => [data.canon(n), n]));
  const raids = data.raids
    .map((r) => ({ url: r.url, time: r.time, characters: [...own].filter(([c]) => r.names.has(c)).map(([, n]) => n) }))
    .filter((r) => r.characters.length);
  return { isMember: [...own.keys()].some((n) => data.members.has(n)), raids };
}

const legionSince = () => Date.now() - LEGION_PERIOD_DAYS * 864e5;

// { ok, note } для умови guildMember за іменами персонажів профілю.
async function checkGuildMember(characterNames) {
  if (!characterNames.length) return { ok: false, note: 'Немає персонажів у профілі' };
  let found;
  try {
    found = await findProfileRaids(characterNames);
  } catch (err) {
    console.error('[giveaway] guild data', err.message);
    return { ok: false, note: 'Не вдалося перевірити гільдію - спробуй пізніше' };
  }
  if (found.isMember) return { ok: true, note: 'Ви учасник гільдії' };
  const since = legionSince();
  const count = found.raids.filter((r) => r.time >= since).length;
  if (count >= LEGION_MIN_RAIDS) return { ok: true, note: `Ви легіонер з ${count} рейдів за пів року` };
  return { ok: false, note: `Легіонер: ${count}/${LEGION_MIN_RAIDS} рейдів за пів року` };
}

// GET /auth/me/raids - рейди гравця для вкладки "Мої рейди" в профілі:
// той самий підрахунок, що й умова розіграшу guildMember. siteRaid - рейд
// на сайті, до якого офіцер прив'язав цей лог (якщо є).
export async function handleListMyRaids(env, session) {
  const { results: chars } = await env.DB
    .prepare('SELECT character_name FROM user_characters WHERE discord_id = ? ORDER BY is_primary DESC, character_name')
    .bind(session.discordId)
    .all();
  const names = chars.map((c) => c.character_name);
  let found = { isMember: false, raids: [] };
  if (names.length) {
    try {
      found = await findProfileRaids(names);
    } catch (err) {
      console.error('[my-raids] guild data', err.message);
      throw new HttpError(503, 'Не вдалося завантажити дані рейдів - спробуй пізніше');
    }
  }
  const { results: siteRaids } = await env.DB
    .prepare("SELECT id, title, potion_log_url FROM raids WHERE potion_log_url IS NOT NULL AND potion_log_url <> ''")
    .all();
  const byUrl = new Map(siteRaids.map((r) => [normLogUrl(r.potion_log_url), { id: r.id, title: r.title }]));
  const raids = found.raids
    .sort((a, b) => b.time - a.time)
    .map((r) => ({ time: r.time, raidUrl: r.url, characters: r.characters, siteRaid: byUrl.get(normLogUrl(r.url)) || null }));
  return jsonResponse({
    raids,
    hasCharacters: names.length > 0,
    guildMember: found.isMember,
    legion: { minRaids: LEGION_MIN_RAIDS, periodDays: LEGION_PERIOD_DAYS, since: legionSince() }
  });
}

// { eligible, missing: [текст для гравця], checks: { ключ умови: { ok, note } } } -
// чого бракує, щоб узяти участь; checks - лише для увімкнених умов (note -
// той самий текст, що в missing).
export async function checkGiveawayEligibility(db, raid, criteria, discordId) {
  const missing = [];
  const checks = {};
  const fail = (key, note) => { checks[key] = { ok: false, note }; missing.push(note); };
  const needChars = criteria.gearScore || criteria.softs || criteria.noPenalties || criteria.guildMember;
  const characters = needChars
    ? (await db
      .prepare(
        `SELECT c.character_name, c.gear_score,
                EXISTS (SELECT 1 FROM character_gear_scores g
                        WHERE g.discord_id = c.discord_id AND g.character_name = c.character_name) AS has_spec_gs
         FROM user_characters c WHERE c.discord_id = ?`
      )
      .bind(discordId)
      .all()).results
    : [];
  const ownNames = new Set(characters.map((c) => lower(c.character_name)));

  if (criteria.signup) {
    const signup = await db
      .prepare('SELECT status, source, created_at FROM raid_signups WHERE raid_id = ? AND discord_id = ?')
      .bind(raid.id, discordId)
      .first();
    // Запис із Discord з'являється на сайті з затримкою синхронізації, але
    // Raid-Helper сам закриває запис на старті рейду - тож час не звіряємо.
    const inTime = signup && (signup.source === 'discord' || !raid.starts_at
      || Date.parse(signup.created_at) <= Date.parse(raid.starts_at));
    if (!signup || signup.status === 'absent' || !inTime) fail('signup', 'Не записаний у рейд до його початку');
    else checks.signup = { ok: true };
  }

  if (criteria.gearScore) {
    if (!characters.length) {
      fail('gearScore', 'Немає персонажів у профілі');
    } else {
      const noGs = characters.filter((c) => !c.has_spec_gs && c.gear_score == null).map((c) => c.character_name);
      if (noGs.length) fail('gearScore', `Не вказано GS: ${noGs.join(', ')}`);
      else checks.gearScore = { ok: true };
    }
  }

  if (criteria.softs) {
    const { results } = await db
      .prepare('SELECT player_name, discord_id FROM soft_reserves WHERE raid_id = ?')
      .bind(raid.id)
      .all();
    let has = results.some((r) => r.discord_id === discordId || ownNames.has(lower(r.player_name)));
    // Хто передав свій софт іншому гравцю, теж бере участь у рейді софтом.
    if (!has && ownNames.size) {
      const { results: transfers } = await db
        .prepare('SELECT from_player FROM raid_weight_transfers WHERE raid_id = ?')
        .bind(raid.id)
        .all();
      has = transfers.some((t) => ownNames.has(lower(t.from_player)));
    }
    if (!has) fail('softs', 'Немає софтів у цьому рейді');
    else checks.softs = { ok: true };
  }

  if (criteria.noPenalties) {
    const { results } = await db
      .prepare('SELECT DISTINCT player_name FROM raid_penalty_entries WHERE raid_id = ?')
      .bind(raid.id)
      .all();
    const fined = results.map((r) => r.player_name).filter((n) => ownNames.has(lower(n)));
    if (fined.length) fail('noPenalties', `Є штраф у рейді: ${fined.join(', ')}`);
    else checks.noPenalties = { ok: true };
  }

  if (criteria.guildMember) {
    const result = await checkGuildMember(characters.map((c) => c.character_name));
    if (result.ok) checks.guildMember = { ok: true, note: result.note };
    else fail('guildMember', result.note);
  }

  return { eligible: !missing.length, missing, checks };
}

// ---------- відповідь ----------

// Прихований приз (розіграш наосліп) гравці бачать лише після раунду;
// офіцер, що веде розіграш (canSee), - завжди, з позначкою hidden; інші офіцери - як гравці.
function prizeView(round, canSee = true) {
  const hidden = Boolean(round.hidden);
  if (hidden && !canSee && !['done', 'void', 'rerolled'].includes(round.status)) return { type: 'hidden', hidden: true };
  const quantity = round.quantity || 1;
  if (round.gold != null) return { type: 'gold', gold: round.gold, quantity, hidden };
  const item = catalogById.get(round.item_id);
  return {
    type: 'item',
    itemId: round.item_id,
    name: item?.name || `#${round.item_id}`,
    icon: item?.icon || 'inv_misc_questionmark',
    quality: item?.quality ?? 1,
    // Доданим з сайту предметам опису немає в data/item-icons.json - шлемо його.
    tooltip: item?.custom ? item.tooltip : undefined,
    quantity,
    hidden
  };
}

// Керує розіграшем (скасування, видача, перекидання, наступний раунд) лише
// офіцер, що його почав - щоб кілька офіцерів не перебивали одне одного.
// Розіграші до цього правила (без created_by_discord_id) - будь-який офіцер.
function isGiveawayOwner(giveaway, session) {
  return !giveaway.created_by_discord_id || giveaway.created_by_discord_id === session.discordId;
}

async function requireGiveawayOwner(db, raid, session, giveaway) {
  await requireRaidOfficer(db, raid.id, raid, session);
  if (!isGiveawayOwner(giveaway, session)) {
    throw new HttpError(403, `Керувати розіграшем може лише офіцер, що його почав: ${giveaway.created_by}`);
  }
}

// Чернетка, поки розіграш не йде: умови й особистий статус гравця (щоб
// встиг підготуватись); офіцерам - ще й самі призи (підхопити чернетку з
// іншого пристрою). null - чернетки немає або розіграш уже триває.
async function upcomingView(db, raid, session, isOfficer, giveaway) {
  if (giveaway && giveaway.status === 'active') return null;
  const draft = await getDraftRow(db, raid);
  if (!draft) return null;
  const criteria = parseCriteria(draft.criteria);
  const { checks, missing } = await checkGiveawayEligibility(db, raid, criteria, session.discordId);
  const view = { criteria, checks, missing, updatedAt: draft.updated_at };
  if (isOfficer) {
    try { view.prizes = JSON.parse(draft.prizes); } catch { view.prizes = []; }
  }
  return view;
}

// Скільки лотів гравець виграв у цьому розіграші. Перекинуті (rerolled) не
// рахуються - приз тоді дістався іншому.
export const GIVEAWAY_MAX_WINS = 3;
// Ліміт - на весь рейд: рахуються виграші з усіх його розіграшів (перекинуті
// "rerolled" - ні, приз за переможцем не лишився).
async function countRaidWins(db, raidId, discordId) {
  const row = await db
    .prepare(
      `SELECT COUNT(*) AS wins FROM raid_giveaway_rounds r JOIN raid_giveaways g ON g.id = r.giveaway_id
       WHERE g.raid_id = ? AND r.status = 'done' AND r.winner_discord_id = ?`
    )
    .bind(raidId, discordId)
    .first();
  return row?.wins || 0;
}

async function giveawayState(db, raid, session) {
  await loadCatalog(db);
  const giveaway = await getLatestGiveaway(db, raid.id);
  const isOfficer = await isRaidOfficer(db, raid.id, raid, session.discordId);
  if (!giveaway) {
    return { serverNow: nowIso(), canManage: isOfficer, giveaway: null, me: null, upcoming: await upcomingView(db, raid, session, isOfficer, null) };
  }
  const canManage = isOfficer && isGiveawayOwner(giveaway, session);

  const rounds = await advanceGiveaway(db, giveaway);
  const upcoming = await upcomingView(db, raid, session, isOfficer, giveaway);
  const rolls = await listRolls(db, giveaway.id);
  const criteria = parseCriteria(giveaway.criteria);
  const active = rounds.find((r) => r.status === 'active');

  let me = null;
  if (giveaway.status === 'active') {
    const eligibility = await checkGiveawayEligibility(db, raid, criteria, session.discordId);
    const myRoll = active ? rolls.find((r) => r.round_id === active.id && r.discord_id === session.discordId) : null;
    const wins = await countRaidWins(db, raid.id, session.discordId);
    me = {
      discordId: session.discordId,
      ...eligibility,
      excluded: Boolean(active && active.excluded_discord_id === session.discordId),
      wins,
      // Свій рол у поточному раунді лишається видно, навіть якщо ліміт уже вибрано.
      winLimitReached: criteria.winLimit && wins >= GIVEAWAY_MAX_WINS && !myRoll,
      roll: myRoll ? myRoll.roll : null
    };
  }

  // Кому перейде приз - лише ведучому й лише поки є що передавати.
  const passable = (r) => canManage && r.status === 'done' && !r.delivered;
  const wins = rounds.some(passable) ? await raidWinCounts(db, raid.id) : null;
  const nextOf = (r) => {
    if (!passable(r)) return null;
    const next = nextContenders(r, rolls, wins, criteria.winLimit);
    return next.length ? { roll: next[0].roll, names: next.map((x) => x.player_name) } : null;
  };

  return {
    serverNow: nowIso(),
    canManage,
    giveaway: {
      id: giveaway.id,
      status: giveaway.status,
      changedAt: giveaway.changed_at,
      criteria,
      roundSeconds: giveaway.round_seconds,
      waitingForOfficer: isWaitingForOfficer(giveaway, rounds),
      createdBy: giveaway.created_by,
      finishedAt: giveaway.finished_at,
      createdAt: giveaway.created_at,
      rounds: rounds.map((r) => ({
        id: r.id,
        position: r.position,
        prize: prizeView(r, canManage),
        status: r.status,
        startsAt: r.starts_at,
        endsAt: r.ends_at,
        winner: r.winner_discord_id ? { discordId: r.winner_discord_id, name: r.winner_name, roll: r.winner_roll } : null,
        delivered: Boolean(r.delivered),
        next: nextOf(r),
        declined: rolls
          .filter((x) => x.round_id === r.id && x.declined)
          .sort(compareRolls)
          .map((x) => ({ name: x.player_name, roll: x.roll })),
        rolls: rolls
          .filter((x) => x.round_id === r.id)
          .sort(compareRolls)
          .map((x) => ({ discordId: x.discord_id, name: x.player_name, roll: x.roll, tieRoll: x.tie_roll }))
      }))
    },
    me,
    upcoming
  };
}

// ---------- обробники ----------

export async function handleGetGiveaway(request, env, raid, session) {
  return jsonResponse(await giveawayState(env.DB, raid, session));
}

// Переможці всіх розіграшів рейду - вкладка "Лудоманія" (бачать усі гравці, і
// після завершення рейду). Лише зіграні раунди: приз наосліп тут уже відкритий.
export async function handleListGiveawayWinners(request, env, raid) {
  const db = env.DB;
  await loadCatalog(db);
  const { results } = await db
    .prepare(
      `SELECT r.*, g.id AS giveaway_id, g.created_by AS giveaway_by, g.created_at AS giveaway_at
       FROM raid_giveaway_rounds r JOIN raid_giveaways g ON g.id = r.giveaway_id
       WHERE g.raid_id = ? AND r.status IN ('done', 'void', 'rerolled')
         -- Лоти, які так і не розіграли (дострокове скасування), - не результат.
         AND ${PLAYED_ROUND_SQL}
       ORDER BY g.id ASC, r.position ASC`
    )
    .bind(raid.id)
    .all();
  // Нічия на першому місці - хто перекидав і з яким числом (пояснення в картці).
  // Там само - хто відмовився від призу.
  const { results: rollRows } = await db
    .prepare(
      `SELECT round_id, player_name, roll, tie_roll, declined
       FROM raid_giveaway_rolls
       WHERE round_id IN (SELECT r.id FROM raid_giveaway_rounds r
                          JOIN raid_giveaways g ON g.id = r.giveaway_id
                          WHERE g.raid_id = ?)
         AND (tie_roll IS NOT NULL OR declined = 1)`
    )
    .bind(raid.id)
    .all();
  const rowsByRound = new Map();
  rollRows.forEach((t) => {
    if (!rowsByRound.has(t.round_id)) rowsByRound.set(t.round_id, []);
    rowsByRound.get(t.round_id).push(t);
  });
  return jsonResponse({
    winners: results.map((r) => ({
      // Нічия - лише серед тих, чий перший рол такий самий, як у переможця.
      tie: (rowsByRound.get(r.id) || [])
        .filter((t) => t.tie_roll != null && t.roll === r.winner_roll)
        .map((t) => ({ name: t.player_name, tieRoll: t.tie_roll })),
      declined: (rowsByRound.get(r.id) || [])
        .filter((t) => t.declined)
        .sort((a, b) => b.roll - a.roll)
        .map((t) => ({ name: t.player_name, roll: t.roll })),
      giveawayId: r.giveaway_id,
      giveawayBy: r.giveaway_by,
      giveawayAt: r.giveaway_at,
      prize: prizeView(r),
      status: r.status,
      endsAt: r.ends_at,
      winner: r.winner_discord_id ? { name: r.winner_name, roll: r.winner_roll } : null,
      delivered: Boolean(r.delivered)
    }))
  });
}

export async function handleListGiveawayPrizes(request, env, raid, session) {
  await requireRaidOfficer(env.DB, raid.id, raid, session);
  return jsonResponse(await catalogResponse(env.DB, session));
}

// ---------- каталог призів (редагують офіцери гільдії) ----------

// Каталог = вбудований (giveaway-prizes.js) + рядки giveaway_catalog.
// catalogById - усі відомі предмети (і прибрані - для старих раундів),
// activeCatalogIds - ті, що зараз можна обрати. Кешується в пам'яті ізоляту на
// CATALOG_TTL_MS: стан розіграшу опитують кожні кілька секунд, а читання D1
// мають денний ліміт. Де потрібен актуальний список (каталог офіцера, старт
// розіграшу) - loadCatalog(db, { fresh: true }).
let catalogById = new Map(GIVEAWAY_PRIZES_BY_ID);
let activeCatalogIds = new Set(GIVEAWAY_PRIZES_BY_ID.keys());

const CATALOG_TTL_MS = 60 * 1000;
let catalogLoadedAt = 0;

async function loadCatalog(db, { fresh = false } = {}) {
  if (!fresh && Date.now() - catalogLoadedAt < CATALOG_TTL_MS) return;
  const { results } = await db.prepare('SELECT * FROM giveaway_catalog').all();
  const byId = new Map(GIVEAWAY_PRIZES_BY_ID);
  const active = new Set(GIVEAWAY_PRIZES_BY_ID.keys());
  for (const r of results) {
    // gems-red/-blue/... - старі категорії, до об'єднання в "Камені".
    const category = r.category.startsWith('gems-') ? 'gems' : r.category;
    byId.set(r.item_id, {
      id: r.item_id, name: r.name, icon: r.icon, quality: r.quality, category, tooltip: r.tooltip, custom: true
    });
    if (r.removed) active.delete(r.item_id); else active.add(r.item_id);
  }
  catalogById = byId;
  activeCatalogIds = active;
  catalogLoadedAt = Date.now();
}

async function isGuildOfficer(db, discordId) {
  return Boolean(await db.prepare('SELECT 1 FROM default_officers WHERE discord_id = ?').bind(discordId).first());
}

async function requireGuildOfficer(db, session) {
  if (!(await isGuildOfficer(db, session.discordId))) throw new HttpError(403, 'Каталог призів редагують лише офіцери гільдії');
}

async function catalogResponse(db, session) {
  await loadCatalog(db, { fresh: true });
  return {
    categories: GIVEAWAY_PRIZE_CATEGORIES,
    prizes: [...activeCatalogIds].map((id) => catalogById.get(id)),
    roundSeconds: GIVEAWAY_ROUND_SECONDS,
    canEditCatalog: await isGuildOfficer(db, session.discordId)
  };
}

function upsertCatalogRow(db, item, removed, session) {
  return db.prepare(
    `INSERT INTO giveaway_catalog (item_id, name, icon, quality, category, tooltip, removed, updated_by, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (item_id) DO UPDATE SET name = excluded.name, icon = excluded.icon, quality = excluded.quality,
       category = excluded.category, tooltip = excluded.tooltip, removed = excluded.removed,
       updated_by = excluded.updated_by, updated_at = excluded.updated_at`
  ).bind(item.id, item.name, item.icon, item.quality ?? 1, item.category, item.tooltip || null, removed, session.username, nowIso()).run();
}

// body: { itemId, category } - додати предмет за WoW ID; назва, іконка,
// якість і опис - з Wowhead (WotLK).
export async function handleAddCatalogPrize(request, env, raid, session) {
  const db = env.DB;
  await requireGuildOfficer(db, session);
  const body = await readJson(request);
  const itemId = Number(body.itemId);
  if (!Number.isInteger(itemId) || itemId < 1 || itemId > 999999) throw new HttpError(400, 'WoW ID - ціле додатне число');
  if (!GIVEAWAY_PRIZE_CATEGORIES.some((c) => c.key === body.category)) throw new HttpError(400, 'Обери категорію');
  let data = null;
  try {
    const res = await fetch(`https://nether.wowhead.com/tooltip/item/${itemId}?dataEnv=8&locale=0`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (res.ok) data = await res.json();
  } catch { data = null; }
  if (!data?.name || !data?.icon) throw new HttpError(404, `Предмет ${itemId} не знайдено на Wowhead`);
  await upsertCatalogRow(db, {
    id: itemId, name: data.name, icon: data.icon, quality: data.quality, category: body.category, tooltip: data.tooltip
  }, 0, session);
  return jsonResponse(await catalogResponse(db, session));
}

// Прибрати предмет з каталогу (і вбудований теж): рядок лишається з
// removed = 1 - старі раунди й далі показують назву та іконку.
export async function handleRemoveCatalogPrize(request, env, raid, session, itemId) {
  const db = env.DB;
  await requireGuildOfficer(db, session);
  await loadCatalog(db, { fresh: true });
  if (!activeCatalogIds.has(itemId)) throw new HttpError(404, 'Цього предмета немає в каталозі');
  await upsertCatalogRow(db, catalogById.get(itemId), 1, session);
  return jsonResponse(await catalogResponse(db, session));
}

// body: { prizes: [{ itemId, count, hidden? } | { gold, count, hidden? }], criteria: {...}, roundSeconds }
export async function handleStartGiveaway(request, env, raid, session) {
  const db = env.DB;
  await loadCatalog(db, { fresh: true });
  await requireRaidOfficer(db, raid.id, raid, session);
  if (raid.status === 'completed') throw new HttpError(400, 'Рейд завершено');

  const latest = await getLatestGiveaway(db, raid.id);
  if (latest && latest.status === 'active') {
    await advanceGiveaway(db, latest);
    if (latest.status === 'active') throw new HttpError(409, 'Розіграш уже триває');
  }

  const body = await readJson(request);
  const roundSeconds = Number(body.roundSeconds);
  if (!GIVEAWAY_ROUND_SECONDS.includes(roundSeconds)) throw new HttpError(400, 'Невідома тривалість раунду');
  if (!body.criteria || typeof body.criteria !== 'object') throw new HttpError(400, 'Потрібні умови участі');
  const criteria = Object.fromEntries(CRITERIA_KEYS.map((k) => [k, criterionValue(body.criteria, k)]));

  if (!Array.isArray(body.prizes) || !body.prizes.length) throw new HttpError(400, 'Не обрано жодного призу');
  // Кожен рядок - один раунд; кількість розігрується пачкою.
  const rounds = [];
  for (const p of body.prizes) {
    const quantity = Number(p?.count ?? 1);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new HttpError(400, `Кількість призу - ціле число від 1 до ${MAX_QUANTITY}`);
    }
    if (p.itemId != null) {
      const itemId = Number(p.itemId);
      if (!activeCatalogIds.has(itemId)) throw new HttpError(400, `Невідомий приз: ${p.itemId}`);
      rounds.push({ itemId, gold: null, quantity, hidden: Boolean(p.hidden) });
    } else {
      const gold = Number(p.gold);
      if (!Number.isInteger(gold) || gold < 1 || gold > MAX_GOLD) throw new HttpError(400, `Золото - ціле число від 1 до ${MAX_GOLD}`);
      rounds.push({ itemId: null, gold, quantity, hidden: Boolean(p.hidden) });
    }
  }
  if (rounds.length > MAX_ROUNDS) throw new HttpError(400, `Не більше ${MAX_ROUNDS} призів за розіграш`);

  const created = await db
    .prepare(
      `INSERT INTO raid_giveaways (raid_id, status, criteria, round_seconds, created_by, created_by_discord_id, created_at)
       VALUES (?, 'active', ?, ?, ?, ?, ?) RETURNING id`
    )
    .bind(raid.id, JSON.stringify(criteria), roundSeconds, session.username, session.discordId, nowIso())
    .first();
  // Призи розігруються врізнобій, а не в порядку списку офіцера (Фішер-Єйтс).
  // body.prizes нижче (аудит) лишається як був - порядок черги він не видає.
  const queue = [...rounds];
  for (let i = queue.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  await db.batch(queue.map((r, i) => db
    .prepare("INSERT INTO raid_giveaway_rounds (giveaway_id, position, item_id, gold, quantity, hidden, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')")
    .bind(created.id, i + 1, r.itemId, r.gold, r.quantity, r.hidden ? 1 : 0)));
  await insertAudit(db, raid.id, session.username, 'giveaway_start', {
    rounds: rounds.length,
    // Приховані призи в історії не розкриваємо.
    prizes: body.prizes.map((p) => (p.hidden ? { hidden: true }
      : p.itemId != null
        ? { name: catalogById.get(Number(p.itemId)).name, count: Number(p.count ?? 1) }
        : { gold: Number(p.gold), count: Number(p.count ?? 1) })),
    criteria
  });
  // Розіграш почався - анонс "скоро" більше не потрібен.
  await db.prepare('DELETE FROM raid_giveaway_drafts WHERE raid_id = ?').bind(raid.id).run();

  return jsonResponse(await giveawayState(db, raid, session), 201);
}

// Чернетка розіграшу (офіцер формує призи). body: { prizes: [{ itemId?, gold?,
// count, hidden }], criteria: {...} }. Порожній список призів - видаляє
// чернетку. Призи лише зберігаються (для іншого пристрою офіцера) - перевіряє
// їх старт розіграшу, тож тут достатньо обрізати до допустимої форми.
export async function handleSaveGiveawayDraft(request, env, raid, session) {
  const db = env.DB;
  await requireRaidOfficer(db, raid.id, raid, session);
  const body = await readJson(request);
  const prizes = (Array.isArray(body.prizes) ? body.prizes : []).slice(0, MAX_ROUNDS).map((p) => {
    const count = Math.max(1, Math.min(MAX_QUANTITY, Math.floor(Number(p?.count)) || 1));
    if (p?.itemId != null) return { itemId: Math.floor(Number(p.itemId)) || 0, count, hidden: Boolean(p.hidden) };
    return { gold: Math.max(1, Math.min(MAX_GOLD, Math.floor(Number(p?.gold)) || 1)), count: 1, hidden: Boolean(p?.hidden) };
  }).filter((p) => p.gold != null || p.itemId > 0);

  // Подія до першого розіграшу: анонс з умовами видно з її створення, тож
  // умови зберігаються й без призів (інакше гравці бачили б не ті умови).
  const keepEmpty = isEventRaid(raid) && !(await getGiveawaySummary(db, raid.id));
  if ((!prizes.length && !keepEmpty) || raid.status === 'completed') {
    await db.prepare('DELETE FROM raid_giveaway_drafts WHERE raid_id = ?').bind(raid.id).run();
    return jsonResponse({ ok: true, draft: false });
  }
  const source = body.criteria && typeof body.criteria === 'object' ? body.criteria : {};
  // Чого клієнт не надіслав - вимкнено (умови, яких немає в цьому рейді:
  // софти/штрафи в спрощеному рейді чи події).
  const criteria = Object.fromEntries(CRITERIA_KEYS.map((k) => [k, criterionValue(source, k)]));
  await db
    .prepare(
      `INSERT INTO raid_giveaway_drafts (raid_id, prizes, criteria, updated_by, updated_by_discord_id, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(raid_id) DO UPDATE SET prizes = excluded.prizes, criteria = excluded.criteria,
         updated_by = excluded.updated_by, updated_by_discord_id = excluded.updated_by_discord_id, updated_at = excluded.updated_at`
    )
    .bind(raid.id, JSON.stringify(prizes), JSON.stringify(criteria), session.username, session.discordId, nowIso())
    .run();
  return jsonResponse({ ok: true, draft: true });
}

export async function handleGiveawayRoll(request, env, raid, session) {
  const db = env.DB;
  const giveaway = await getLatestGiveaway(db, raid.id);
  if (!giveaway || giveaway.status !== 'active') throw new HttpError(400, 'Зараз немає розіграшу');
  const rounds = await advanceGiveaway(db, giveaway);
  const now = Date.now();
  const active = rounds.find((r) => r.status === 'active');
  if (!active || now < Date.parse(active.starts_at) || now >= Date.parse(active.ends_at)) {
    throw new HttpError(400, 'Раунд ще не почався або вже закінчився');
  }
  if (active.excluded_discord_id === session.discordId) {
    throw new HttpError(403, 'Цей приз перекидається без тебе - ти вже його вигравав');
  }
  const criteria = parseCriteria(giveaway.criteria);
  if (criteria.winLimit && await countRaidWins(db, raid.id, session.discordId) >= GIVEAWAY_MAX_WINS) {
    throw new HttpError(403, `Ти вже виграв ${GIVEAWAY_MAX_WINS} лоти в цьому рейді - решту призів розіграють без тебе`);
  }
  const { eligible, missing } = await checkGiveawayEligibility(db, raid, criteria, session.discordId);
  if (!eligible) throw new HttpError(403, missing.join('; '));

  const name = (await raidCharacterName(db, raid.id, session.discordId))
    || (await getUserDisplayName(db, session.discordId)) || session.username;
  const { meta } = await db
    .prepare(
      `INSERT OR IGNORE INTO raid_giveaway_rolls (round_id, discord_id, player_name, roll, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .bind(active.id, session.discordId, name, rollD100(), nowIso(now))
    .run();
  if (!meta.changes) throw new HttpError(409, 'Ти вже кинув у цьому раунді');

  return jsonResponse(await giveawayState(db, raid, session));
}

export async function handleCancelGiveaway(request, env, raid, session) {
  const db = env.DB;
  await requireRaidOfficer(db, raid.id, raid, session);
  const giveaway = await getLatestGiveaway(db, raid.id);
  if (!giveaway || giveaway.status !== 'active') throw new HttpError(400, 'Зараз немає розіграшу');
  await requireGiveawayOwner(db, raid, session, giveaway);
  await db.batch([
    db.prepare("UPDATE raid_giveaways SET status = 'cancelled', finished_at = ? WHERE id = ? AND status = 'active'")
      .bind(nowIso(), giveaway.id),
    // Незіграні й поточний раунд - без переможця.
    db.prepare("UPDATE raid_giveaway_rounds SET status = 'void' WHERE giveaway_id = ? AND status IN ('pending', 'active')")
      .bind(giveaway.id)
  ]);
  await insertAudit(db, raid.id, session.username, 'giveaway_cancel', { giveawayId: giveaway.id });
  return jsonResponse(await giveawayState(db, raid, session));
}

async function loadRoundOr404(db, raid, roundId) {
  const round = await db
    .prepare(
      `SELECT g.* FROM raid_giveaway_rounds g JOIN raid_giveaways w ON w.id = g.giveaway_id
       WHERE g.id = ? AND w.raid_id = ?`
    )
    .bind(roundId, raid.id)
    .first();
  if (!round) throw new HttpError(404, 'Раунд не знайдено');
  return round;
}

// Переможця немає (не відгукнувся) або ніхто не кинув - приз розігрується
// ще раз новим раундом у кінці черги; попередній переможець не бере участі.
export async function handleRerollGiveawayRound(request, env, raid, session, roundId) {
  const db = env.DB;
  await requireRaidOfficer(db, raid.id, raid, session);
  if (raid.status === 'completed') throw new HttpError(400, 'Рейд завершено');
  const round = await loadRoundOr404(db, raid, roundId);
  await loadCatalog(db);
  if (!['done', 'void'].includes(round.status)) throw new HttpError(400, 'Перекинути можна лише зіграний раунд');
  if (round.delivered) throw new HttpError(400, 'Приз уже видано');
  const giveaway = await getGiveaway(db, raid.id, round.giveaway_id);
  await requireGiveawayOwner(db, raid, session, giveaway);
  if (giveaway.status === 'cancelled') throw new HttpError(400, 'Розіграш скасовано');

  const last = await db
    .prepare('SELECT COALESCE(MAX(position), 0) AS pos FROM raid_giveaway_rounds WHERE giveaway_id = ?')
    .bind(giveaway.id)
    .first();
  const { meta } = await db
    .prepare("UPDATE raid_giveaway_rounds SET status = 'rerolled' WHERE id = ? AND status = ?")
    .bind(round.id, round.status)
    .run();
  if (!meta.changes) throw new HttpError(409, 'Раунд уже змінено');
  await db.batch([
    db.prepare(
      `INSERT INTO raid_giveaway_rounds (giveaway_id, position, item_id, gold, quantity, hidden, status, excluded_discord_id)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`
    ).bind(giveaway.id, last.pos + 1, round.item_id, round.gold, round.quantity || 1, round.hidden, round.winner_discord_id),
    // Розіграш уже скінчився - продовжуємо його цим раундом.
    db.prepare("UPDATE raid_giveaways SET status = 'active', finished_at = NULL WHERE id = ? AND status = 'finished'")
      .bind(giveaway.id),
    touchGiveawayStatement(db, giveaway.id)
  ]);
  await insertAudit(db, raid.id, session.username, 'giveaway_reroll', {
    prize: prizeView(round),
    previousWinner: round.winner_name || null
  });
  return jsonResponse(await giveawayState(db, raid, session));
}

// body: { from: discordId переможця, що відмовився } - приз переходить
// наступному за вже наявними ролами, без нового раунду. Доступно й після
// завершення рейду (відмова часто стається під час видачі).
export async function handlePassGiveawayPrize(request, env, raid, session, roundId) {
  const db = env.DB;
  await requireRaidOfficer(db, raid.id, raid, session);
  const round = await loadRoundOr404(db, raid, roundId);
  await loadCatalog(db);
  if (round.status !== 'done') throw new HttpError(400, 'У раунді немає переможця');
  if (round.delivered) throw new HttpError(400, 'Приз уже видано');
  const giveaway = await getGiveaway(db, raid.id, round.giveaway_id);
  await requireGiveawayOwner(db, raid, session, giveaway);
  const body = await readJson(request);
  // Переможець міг змінитись (інша вкладка) - не передаємо приз двічі.
  if (body.from !== round.winner_discord_id) throw new HttpError(409, 'Раунд уже змінено');

  const { results: rolls } = await db
    .prepare('SELECT * FROM raid_giveaway_rolls WHERE round_id = ?')
    .bind(round.id)
    .all();
  const contenders = nextContenders(round, rolls, await raidWinCounts(db, raid.id), parseCriteria(giveaway.criteria).winLimit);
  if (!contenders.length) throw new HttpError(400, 'Інших претендентів на цей приз немає');
  const { winner, tieRolls } = breakTie(contenders);
  const { meta } = await db
    .prepare(
      `UPDATE raid_giveaway_rounds SET winner_discord_id = ?, winner_name = ?, winner_roll = ?
       WHERE id = ? AND status = 'done' AND delivered = 0 AND winner_discord_id = ?`
    )
    .bind(winner.discord_id, winner.player_name, winner.roll, round.id, round.winner_discord_id)
    .run();
  if (!meta.changes) throw new HttpError(409, 'Раунд уже змінено');
  await db.batch([
    db.prepare('UPDATE raid_giveaway_rolls SET declined = 1 WHERE round_id = ? AND discord_id = ?')
      .bind(round.id, round.winner_discord_id),
    ...tieRollUpdates(db, round.id, tieRolls),
    touchGiveawayStatement(db, giveaway.id)
  ]);
  await insertAudit(db, raid.id, session.username, 'giveaway_pass', {
    prize: prizeView(round),
    previousWinner: round.winner_name,
    winner: winner.player_name
  });
  return jsonResponse(await giveawayState(db, raid, session));
}

// body: { delivered: boolean } - офіцер передав приз у грі.
export async function handleSetGiveawayDelivered(request, env, raid, session, roundId) {
  const db = env.DB;
  await requireRaidOfficer(db, raid.id, raid, session);
  const round = await loadRoundOr404(db, raid, roundId);
  await loadCatalog(db);
  if (round.status !== 'done') throw new HttpError(400, 'У раунді немає переможця');
  const giveaway = await getGiveaway(db, raid.id, round.giveaway_id);
  await requireGiveawayOwner(db, raid, session, giveaway);
  const body = await readJson(request);
  if (typeof body.delivered !== 'boolean') throw new HttpError(400, 'delivered має бути true або false');
  await db.batch([
    db.prepare('UPDATE raid_giveaway_rounds SET delivered = ? WHERE id = ?').bind(body.delivered ? 1 : 0, round.id),
    touchGiveawayStatement(db, giveaway.id)
  ]);
  await insertAudit(db, raid.id, session.username, body.delivered ? 'giveaway_delivered' : 'giveaway_undelivered', {
    prize: prizeView(round),
    winner: round.winner_name
  });
  // Видача призу - підтвердження офіцера: стартує наступний раунд, якщо
  // інших невиданих призів немає.
  if (body.delivered && raid.status !== 'completed') {
    if (giveaway.status === 'active') {
      const rounds = await advanceGiveaway(db, giveaway);
      if (isWaitingForOfficer(giveaway, rounds) && !rounds.some((r) => r.status === 'done' && !r.delivered)) {
        await startNextRound(db, giveaway);
      }
    }
  }
  return jsonResponse(await giveawayState(db, raid, session));
}

// Наступний раунд вручну - коли видавати нічого (ніхто не кинув, приз
// перекинуто). Поки є невидані призи, кнопка не діє: спершу видача.
export async function handleNextGiveawayRound(request, env, raid, session) {
  const db = env.DB;
  await requireRaidOfficer(db, raid.id, raid, session);
  if (raid.status === 'completed') throw new HttpError(400, 'Рейд завершено');
  const giveaway = await getLatestGiveaway(db, raid.id);
  if (!giveaway || giveaway.status !== 'active') throw new HttpError(400, 'Зараз немає розіграшу');
  await requireGiveawayOwner(db, raid, session, giveaway);
  const rounds = await advanceGiveaway(db, giveaway);
  if (!isWaitingForOfficer(giveaway, rounds)) throw new HttpError(409, 'Раунд уже йде або призів не лишилось');
  if (rounds.some((r) => r.status === 'done' && !r.delivered)) {
    throw new HttpError(400, 'Спершу познач видачу призу переможцю');
  }
  await startNextRound(db, giveaway);
  return jsonResponse(await giveawayState(db, raid, session));
}

// ---------- статистика для сторінки аналітики ----------

// Публічна (без логіну) статистика розіграшів за весь час: GET /giveaways/stats.
// Рахуються лише справді зіграні раунди (PLAYED_ROUND_SQL); перекинуті
// ("rerolled") - ні, їх замінив новий раунд. Гравець - Discord-акаунт: виграші
// різними персонажами одного гравця сходяться в один рядок, ім'я - як у
// профілі: основний персонаж, а якщо не обрано - нік Discord (без кольору класу). Відповідь кешується (Cache API) - сторінку аналітики дивляться
// часто, а дані змінюються лише під час розіграшів.
const STATS_CACHE_TTL_S = 300;
const STATS_CACHE_KEY = 'https://giveaway-stats.cache/v3';
const STATS_TOP_PRIZES = 10;

async function computeGiveawayStats(db) {
  await loadCatalog(db);
  const [{ results: rounds }, { results: rolls }, { results: chars }, { results: users }] = await Promise.all([
    db.prepare(
      `SELECT r.id, r.giveaway_id, r.status, r.item_id, r.gold, r.quantity, r.winner_discord_id, r.winner_name
       FROM raid_giveaway_rounds r JOIN raid_giveaways g ON g.id = r.giveaway_id
       WHERE r.status IN ('done', 'void') AND ${PLAYED_ROUND_SQL}
       ORDER BY r.id ASC`
    ).all(),
    db.prepare(
      `SELECT x.round_id, x.discord_id, x.player_name, x.roll
       FROM raid_giveaway_rolls x
       JOIN raid_giveaway_rounds r ON r.id = x.round_id
       JOIN raid_giveaways g ON g.id = r.giveaway_id
       WHERE r.status IN ('done', 'void') AND ${PLAYED_ROUND_SQL}
       ORDER BY x.created_at ASC`
    ).all(),
    db.prepare('SELECT discord_id, character_name, is_primary FROM user_characters WHERE is_primary = 1').all(),
    db.prepare('SELECT discord_id, username FROM users').all()
  ]);

  const primaryByUser = new Map(chars.map((c) => [c.discord_id, c.character_name]));
  const usernameByUser = new Map(users.map((u) => [u.discord_id, u.username]));

  const players = new Map();
  const player = (discordId, name) => {
    let p = players.get(discordId);
    if (!p) {
      p = { discordId, lastName: name, wins: 0, gold: 0, prizes: new Map(), rounds: new Set(), rollSum: 0, rollCount: 0 };
      players.set(discordId, p);
    }
    if (name) p.lastName = name;
    return p;
  };
  const prizeKey = (r) => (r.gold != null ? 'gold' : `i${r.item_id}`);
  const prizeInfo = (r) => {
    if (r.gold != null) return { type: 'gold' };
    const item = catalogById.get(r.item_id);
    return { type: 'item', itemId: r.item_id, name: item?.name || `#${r.item_id}`, icon: item?.icon || 'inv_misc_questionmark', quality: item?.quality ?? 1 };
  };

  const prizeTop = new Map();
  const giveawayIds = new Set();
  let wonRounds = 0;
  let goldGiven = 0;
  for (const r of rounds) {
    giveawayIds.add(r.giveaway_id);
    if (r.status !== 'done' || !r.winner_discord_id) continue;
    const quantity = r.quantity || 1;
    const key = prizeKey(r);
    // Топ призів - лише ті, що справді дістались переможцю (не "ніхто не кинув").
    const top = prizeTop.get(key) || { ...prizeInfo(r), times: 0, quantity: 0, gold: 0 };
    top.times += 1;
    top.quantity += quantity;
    if (r.gold != null) top.gold += r.gold * quantity;
    prizeTop.set(key, top);

    wonRounds += 1;
    const p = player(r.winner_discord_id, r.winner_name);
    p.wins += 1;
    if (r.gold != null) {
      p.gold += r.gold * quantity;
      goldGiven += r.gold * quantity;
    } else {
      const won = p.prizes.get(key) || { ...prizeInfo(r), times: 0, quantity: 0 };
      won.times += 1;
      won.quantity += quantity;
      p.prizes.set(key, won);
    }
  }
  for (const x of rolls) {
    const p = player(x.discord_id, x.player_name);
    p.rounds.add(x.round_id);
    p.rollSum += x.roll;
    p.rollCount += 1;
  }

  const playerList = [...players.values()].map((p) => {
    const name = primaryByUser.get(p.discordId) || usernameByUser.get(p.discordId) || p.lastName;
    return {
      name,
      wins: p.wins,
      gold: p.gold,
      prizes: [...p.prizes.values()].sort((a, b) => b.quantity - a.quantity),
      rounds: p.rounds.size,
      avgRoll: p.rollCount ? Math.round(p.rollSum / p.rollCount) : null
    };
  }).sort((a, b) => b.wins - a.wins || b.gold - a.gold || b.rounds - a.rounds || a.name.localeCompare(b.name, 'uk'));

  return {
    generatedAt: nowIso(),
    totals: {
      giveaways: giveawayIds.size,
      prizesWon: wonRounds,
      goldGiven,
      winners: playerList.filter((p) => p.wins > 0).length
    },
    players: playerList,
    prizes: [...prizeTop.values()].sort((a, b) => b.times - a.times || b.quantity - a.quantity).slice(0, STATS_TOP_PRIZES)
  };
}

export async function handleGiveawayStats(request, env) {
  const cache = caches.default;
  const cached = await cache.match(STATS_CACHE_KEY);
  if (cached) return new Response(cached.body, cached);
  const response = new Response(JSON.stringify(await computeGiveawayStats(env.DB)), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${STATS_CACHE_TTL_S}` }
  });
  await cache.put(STATS_CACHE_KEY, response.clone());
  return response;
}
