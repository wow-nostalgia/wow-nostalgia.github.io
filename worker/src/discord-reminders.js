// Нагадування про рейд у Discord-канал через вебхук каналу (бот не потрібен).
//
// Секрети воркера:
//   DISCORD_REMINDER_WEBHOOK  - адреса вебхука каналу (без неї функція вимкнена);
//   DISCORD_REMINDER_ROLE_IDS - ID ролей для пінгу через кому (@Рейдер, @Учасники).
// Ім'я й аватарку бере сам вебхук (налаштовуються в Discord).
//
// Автоматично: cron раз на 5 хв шле нагадування рейдам, що стартують у
// найближчі 15 хв (reminder_sent_at - щоб не двічі). Вручну: лідер/офіцер
// рейду з календаря (POST /raids/{id}/reminder), там же приписка (PATCH).

import { HttpError, jsonResponse, readJson } from './util.js';
import { requireRaidOfficer } from './auth.js';
import { getRaid, insertAudit } from './db.js';

const SITE_URL = 'https://wow-nostalgia.github.io';
const AUTO_LEAD_MS = 15 * 60 * 1000;
const MANUAL_COOLDOWN_MS = 60 * 1000;
const MAX_NOTE = 200;
const EMBED_COLOR = 0x7baaf5;

const KYIV_TIME = new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv', hour: '2-digit', minute: '2-digit', hour12: false });
const KYIV_DATE = new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv', day: '2-digit', month: '2-digit', year: 'numeric' });

export function remindersEnabled(env) {
  return Boolean(env.DISCORD_REMINDER_WEBHOOK);
}

function roleIds(env) {
  return String(env.DISCORD_REMINDER_ROLE_IDS || '').split(',').map((s) => s.trim()).filter((s) => /^\d+$/.test(s));
}

// "ЦЛК 25ХМ #4 - 03.12.2026 20:00 - фул дпс" (дату дописуємо, якщо її нема в назві).
function reminderText(raid) {
  const start = new Date(raid.starts_at || raid.created_at);
  const date = KYIV_DATE.format(start);
  const base = raid.title.includes(date) ? raid.title : `${raid.title} - ${date}`;
  const note = (raid.reminder_note || '').trim();
  return `${base} ${KYIV_TIME.format(start)}${note ? ` - ${note}` : ''}`;
}

// Markdown-посилання ламають ] і ) у тексті - екрануємо.
function escapeLinkText(text) {
  return text.replace(/([\\[\]()*_~`|])/g, '\\$1');
}

// color - число 0xRRGGBB (ручне нагадування), інакше типовий.
export async function sendRaidReminder(env, raid, color = EMBED_COLOR) {
  const roles = roleIds(env);
  const url = `${SITE_URL}/raid-manager/raid/?id=${encodeURIComponent(raid.id)}`;
  const res = await fetch(env.DISCORD_REMINDER_WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      // Пінг працює лише з content, не з embed.
      content: roles.map((id) => `<@&${id}>`).join(' ') || undefined,
      embeds: [{ description: `[${escapeLinkText(reminderText(raid))}](${url})`, color }],
      allowed_mentions: { parse: [], roles }
    })
  });
  if (!res.ok) throw new Error(`Discord webhook ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

// ---------- cron ----------

export async function sendDueReminders(env, now) {
  if (!remindersEnabled(env)) return;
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
      console.error('[reminder] send failed', raid.id, err);
      await db.prepare('UPDATE raids SET reminder_sent_at = NULL WHERE id = ?').bind(raid.id).run();
    }
  }
}

// ---------- API ----------

function parseNote(body) {
  if (body.note === undefined) return undefined;
  const note = String(body.note ?? '').trim();
  if (note.length > MAX_NOTE) throw new HttpError(400, `Приписка - до ${MAX_NOTE} символів`);
  return note || null;
}

async function loadManagedRaid(env, raidId, session) {
  const raid = await getRaid(env.DB, raidId);
  if (!raid) throw new HttpError(404, 'Рейд не знайдено');
  await requireRaidOfficer(env.DB, raidId, raid, session);
  return raid;
}

// PATCH { note } - лише зберегти приписку.
export async function handleSaveReminderNote(request, env, raidId, session) {
  const raid = await loadManagedRaid(env, raidId, session);
  const note = parseNote(await readJson(request));
  if (note === undefined) throw new HttpError(400, 'Немає приписки');
  await env.DB.prepare('UPDATE raids SET reminder_note = ? WHERE id = ?').bind(note, raid.id).run();
  return jsonResponse({ reminderNote: note });
}

// POST { note? } - зберегти приписку й надіслати нагадування зараз.
export async function handleSendReminder(request, env, raidId, session) {
  if (!remindersEnabled(env)) throw new HttpError(503, 'Нагадування в Discord не налаштовані');
  const raid = await loadManagedRaid(env, raidId, session);
  if (raid.status === 'completed') throw new HttpError(400, 'Рейд завершено');
  const body = await readJson(request);
  const note = parseNote(body);
  if (note !== undefined) raid.reminder_note = note;
  let color = EMBED_COLOR;
  if (body.color !== undefined) {
    if (!/^#[0-9a-f]{6}$/i.test(String(body.color))) throw new HttpError(400, 'Колір - у форматі #RRGGBB');
    color = parseInt(String(body.color).slice(1), 16);
  }

  const now = Date.now();
  const cutoff = new Date(now - MANUAL_COOLDOWN_MS).toISOString();
  const { meta } = await env.DB
    .prepare(
      `UPDATE raids SET reminder_manual_at = ?, reminder_note = ?
       WHERE id = ? AND (reminder_manual_at IS NULL OR reminder_manual_at < ?)`
    )
    .bind(new Date(now).toISOString(), raid.reminder_note ?? null, raid.id, cutoff)
    .run();
  if (!meta.changes) throw new HttpError(429, 'Нагадування щойно надіслано - спробуй за хвилину');

  try {
    await sendRaidReminder(env, raid, color);
  } catch (err) {
    console.error('[reminder] manual send failed', raid.id, err);
    await env.DB.prepare('UPDATE raids SET reminder_manual_at = NULL WHERE id = ?').bind(raid.id).run();
    throw new HttpError(502, 'Discord не прийняв нагадування');
  }
  await insertAudit(env.DB, raid.id, session.username, 'reminder_sent', { note: raid.reminder_note || null });
  return jsonResponse({ reminderNote: raid.reminder_note ?? null });
}
