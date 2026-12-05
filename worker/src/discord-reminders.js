// Нагадування про рейд у Discord-канал через вебхук каналу (бот не потрібен).
//
// Секрет воркера DISCORD_REMINDER_WEBHOOK - адреса вебхука каналу (без неї
// функція вимкнена). Ім'я (NOSTALGIA) й аватарку передаємо в кожному
// повідомленні. Ручне нагадування може пінгувати ролі з REMINDER_ROLES
// (галочки у вікні), автоматичне - без пінгів.
//
// Два незалежні види:
//   - автоматичне: cron раз на 5 хв, за 15 хв до старту, без приписки
//     (raids.reminder_sent_at - щоб не двічі; скидається при переносі рейду);
//   - ручне (таблиця raid_reminders): лідер/офіцер рейду з меню "⋮" надсилає
//     зараз або планує на час, зі своєю припискою й кольором; заплановані
//     шле той самий cron (точність до 5 хв).

import { HttpError, jsonResponse, readJson } from './util.js';
import { requireRaidOfficer } from './auth.js';
import { getRaid, insertAudit } from './db.js';

const SITE_URL = 'https://wow-nostalgia.github.io';
const AUTO_LEAD_MS = 15 * 60 * 1000;
const NOW_COOLDOWN_MS = 60 * 1000;
// Заплановане, що "проспало" старт рейду більше ніж на стільки, вже не шлемо.
const LATE_GRACE_MS = 15 * 60 * 1000;
const MAX_PENDING = 5;
const MAX_NOTE = 200;
const DEFAULT_COLOR = 0x7baaf5;
const WEBHOOK_USERNAME = 'NOSTALGIA';
const WEBHOOK_AVATAR_URL = 'https://i.postimg.cc/02Rx30XD/photo-2026-12-02-14-05-14.jpg';
// Ролі, які ручне нагадування може пінгувати (ID не секретні - видно в Discord).
export const REMINDER_ROLES = [
  { id: '1275474918321946746', name: 'Рейдер' },
  { id: '1217376628485914684', name: 'Учасники' }
];
const REMINDER_ROLE_IDS = new Set(REMINDER_ROLES.map((r) => r.id));

// "id1,id2" з бази -> лише дозволені ID.
function parseRoles(value) {
  return String(value || '').split(',').filter((id) => REMINDER_ROLE_IDS.has(id));
}

const KYIV_TIME = new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv', hour: '2-digit', minute: '2-digit', hour12: false });
const KYIV_DATE = new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv', day: '2-digit', month: '2-digit', year: 'numeric' });

export function remindersEnabled(env) {
  return Boolean(env.DISCORD_REMINDER_WEBHOOK);
}

function raidStart(raid) {
  return raid.starts_at || raid.created_at;
}

// "ЦЛК 25ХМ #4 - 03.12.2026 20:00 - фул дпс" (дату дописуємо, якщо її нема в назві).
function reminderText(raid, note) {
  const start = new Date(raidStart(raid));
  const date = KYIV_DATE.format(start);
  const base = raid.title.includes(date) ? raid.title : `${raid.title} - ${date}`;
  const extra = (note || '').trim();
  return `${base} ${KYIV_TIME.format(start)}${extra ? ` - ${extra}` : ''}`;
}

// Markdown-посилання ламають ] і ) у тексті - екрануємо.
function escapeLinkText(text) {
  return text.replace(/([\\[\]()*_~`|])/g, '\\$1');
}

async function sendRaidReminder(env, raid, { note = null, color = DEFAULT_COLOR, roles = [] } = {}) {
  const url = `${SITE_URL}/raid-manager/raid/?id=${encodeURIComponent(raid.id)}`;
  const res = await fetch(env.DISCORD_REMINDER_WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      // Ім'я й аватарка - на кожне повідомлення (власні налаштування вебхука ігноруються).
      username: WEBHOOK_USERNAME,
      avatar_url: WEBHOOK_AVATAR_URL,
      // Пінг працює лише з content, не з embed.
      content: roles.map((id) => `<@&${id}>`).join(' ') || undefined,
      embeds: [{ description: `[${escapeLinkText(reminderText(raid, note))}](${url})`, color }],
      // Лише обрані ролі: @everyone чи роль у приписці не спрацюють.
      allowed_mentions: { parse: [], roles }
    })
  });
  if (!res.ok) throw new Error(`Discord webhook ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

// ---------- cron ----------

export async function sendDueReminders(env, now) {
  if (!remindersEnabled(env)) return;
  await sendAutoReminders(env, now);
  await sendScheduledReminders(env, now);
}

async function sendAutoReminders(env, now) {
  const db = env.DB;
  const { results } = await db
    .prepare(
      `SELECT * FROM raids
       WHERE status != 'completed' AND reminder_sent_at IS NULL
         AND starts_at > ? AND starts_at <= ?`
    )
    .bind(now.toISOString(), new Date(now.getTime() + AUTO_LEAD_MS).toISOString())
    .all();
  for (const raid of results) {
    // Спершу "забираємо" рейд - паралельний запуск cron не надішле вдруге.
    const { meta } = await db
      .prepare('UPDATE raids SET reminder_sent_at = ? WHERE id = ? AND reminder_sent_at IS NULL')
      .bind(new Date().toISOString(), raid.id)
      .run();
    if (!meta.changes) continue;
    try {
      await sendRaidReminder(env, raid);
    } catch (err) {
      console.error('[reminder] auto send failed', raid.id, err);
      await db.prepare('UPDATE raids SET reminder_sent_at = NULL WHERE id = ?').bind(raid.id).run();
    }
  }
}

async function sendScheduledReminders(env, now) {
  const db = env.DB;
  const { results } = await db
    .prepare(
      `SELECT m.id AS reminder_id, m.note, m.color, m.roles AS reminder_roles, r.*
       FROM raid_reminders m JOIN raids r ON r.id = m.raid_id
       WHERE m.sent_at IS NULL AND m.send_at <= ?`
    )
    .bind(now.toISOString())
    .all();
  for (const row of results) {
    const { meta } = await db
      .prepare('UPDATE raid_reminders SET sent_at = ? WHERE id = ? AND sent_at IS NULL')
      .bind(new Date().toISOString(), row.reminder_id)
      .run();
    if (!meta.changes) continue;
    // Рейд завершено чи вже давно почався - нагадування втратило сенс.
    if (row.status === 'completed' || now.getTime() > Date.parse(raidStart(row)) + LATE_GRACE_MS) continue;
    try {
      await sendRaidReminder(env, row, { note: row.note, color: row.color, roles: parseRoles(row.reminder_roles) });
    } catch (err) {
      console.error('[reminder] scheduled send failed', row.reminder_id, err);
      await db.prepare('UPDATE raid_reminders SET sent_at = NULL WHERE id = ?').bind(row.reminder_id).run();
    }
  }
}

// ---------- API ----------

async function loadManagedRaid(env, raidId, session) {
  const raid = await getRaid(env.DB, raidId);
  if (!raid) throw new HttpError(404, 'Рейд не знайдено');
  await requireRaidOfficer(env.DB, raidId, raid, session);
  return raid;
}

async function listPending(db, raidId) {
  const { results } = await db
    .prepare(
      `SELECT id, send_at, note, color, roles, created_by FROM raid_reminders
       WHERE raid_id = ? AND sent_at IS NULL ORDER BY send_at ASC`
    )
    .bind(raidId)
    .all();
  return results.map((r) => ({
    id: r.id, sendAt: r.send_at, note: r.note, color: `#${r.color.toString(16).padStart(6, '0')}`, roles: parseRoles(r.roles), createdBy: r.created_by
  }));
}

// GET - заплановані (ще не надіслані) нагадування рейду й ролі для пінгу.
export async function handleListReminders(request, env, raidId, session) {
  await loadManagedRaid(env, raidId, session);
  return jsonResponse({ reminders: await listPending(env.DB, raidId), roles: REMINDER_ROLES });
}

// POST { note?, color?, roles?: [id], sendAt? } - без sendAt надіслати зараз, інакше запланувати.
export async function handleCreateReminder(request, env, raidId, session) {
  if (!remindersEnabled(env)) throw new HttpError(503, 'Нагадування в Discord не налаштовані');
  const db = env.DB;
  const raid = await loadManagedRaid(env, raidId, session);
  if (raid.status === 'completed') throw new HttpError(400, 'Рейд завершено');
  const body = await readJson(request);

  const note = String(body.note ?? '').trim() || null;
  if (note && note.length > MAX_NOTE) throw new HttpError(400, `Приписка - до ${MAX_NOTE} символів`);
  let color = DEFAULT_COLOR;
  if (body.color !== undefined) {
    if (!/^#[0-9a-f]{6}$/i.test(String(body.color))) throw new HttpError(400, 'Колір - у форматі #RRGGBB');
    color = parseInt(String(body.color).slice(1), 16);
  }

  if (body.roles !== undefined && !Array.isArray(body.roles)) throw new HttpError(400, 'roles - масив ID ролей');
  const roles = [...new Set((body.roles || []).map(String))];
  if (roles.some((id) => !REMINDER_ROLE_IDS.has(id))) throw new HttpError(400, 'Невідома роль для пінгу');
  const rolesValue = roles.length ? roles.join(',') : null;

  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  if (body.sendAt) {
    const sendAt = new Date(body.sendAt);
    if (Number.isNaN(sendAt.getTime())) throw new HttpError(400, 'Невалідний час нагадування');
    if (sendAt.getTime() <= now) throw new HttpError(400, 'Час нагадування вже минув');
    if (sendAt.getTime() > Date.parse(raidStart(raid))) throw new HttpError(400, 'Нагадування - не пізніше старту рейду');
    const pending = await db
      .prepare('SELECT COUNT(*) AS n FROM raid_reminders WHERE raid_id = ? AND sent_at IS NULL')
      .bind(raid.id)
      .first();
    if (pending.n >= MAX_PENDING) throw new HttpError(400, `Не більше ${MAX_PENDING} запланованих нагадувань на рейд`);
    await db
      .prepare(
        `INSERT INTO raid_reminders (raid_id, send_at, note, color, roles, created_by, created_by_discord_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(raid.id, sendAt.toISOString(), note, color, rolesValue, session.username, session.discordId, nowIso)
      .run();
    await insertAudit(db, raid.id, session.username, 'reminder_scheduled', { sendAt: sendAt.toISOString(), note });
    return jsonResponse({ reminders: await listPending(db, raid.id) });
  }

  // Зараз: не частіше разу на хвилину на рейд (подвійний клік, два офіцери).
  const recent = await db
    .prepare('SELECT 1 FROM raid_reminders WHERE raid_id = ? AND sent_at > ? LIMIT 1')
    .bind(raid.id, new Date(now - NOW_COOLDOWN_MS).toISOString())
    .first();
  if (recent) throw new HttpError(429, 'Нагадування щойно надіслано - спробуй за хвилину');
  const { meta } = await db
    .prepare(
      `INSERT INTO raid_reminders (raid_id, send_at, note, color, roles, created_by, created_by_discord_id, created_at, sent_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(raid.id, nowIso, note, color, rolesValue, session.username, session.discordId, nowIso, nowIso)
    .run();
  try {
    await sendRaidReminder(env, raid, { note, color, roles });
  } catch (err) {
    console.error('[reminder] manual send failed', raid.id, err);
    await db.prepare('DELETE FROM raid_reminders WHERE id = ?').bind(meta.last_row_id).run();
    throw new HttpError(502, 'Discord не прийняв нагадування');
  }
  await insertAudit(db, raid.id, session.username, 'reminder_sent', { note });
  return jsonResponse({ reminders: await listPending(db, raid.id) });
}

// DELETE /reminders/{id} - скасувати заплановане.
export async function handleDeleteReminder(request, env, raidId, session, reminderId) {
  const db = env.DB;
  const raid = await loadManagedRaid(env, raidId, session);
  const row = await db
    .prepare('SELECT send_at FROM raid_reminders WHERE id = ? AND raid_id = ? AND sent_at IS NULL')
    .bind(reminderId, raid.id)
    .first();
  if (!row) throw new HttpError(404, 'Нагадування не знайдено або вже надіслане');
  await db.prepare('DELETE FROM raid_reminders WHERE id = ? AND sent_at IS NULL').bind(reminderId).run();
  await insertAudit(db, raid.id, session.username, 'reminder_cancelled', { sendAt: row.send_at });
  return jsonResponse({ reminders: await listPending(db, raid.id) });
}
