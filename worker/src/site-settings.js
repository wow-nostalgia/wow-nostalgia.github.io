// Глобальні налаштування сайту (таблиця site_settings, міграція 0041).
// Читає будь-хто без логіну (GET /site/settings - потрібне й незалогіненим,
// бо від нього залежить оформлення кожної сторінки); змінює лише адмін
// (PUT /admin/site-settings з адмін-панелі профілю).
//
// GET смикається на кожен перегляд сторінки, тож відповідь кешуємо в Cache
// API Cloudflare на CACHE_TTL_S: D1 читається раз на хвилину на кожен
// дата-центр, а не на кожного відвідувача. PUT скидає кеш свого дата-центру;
// інші підхоплять зміну не пізніше ніж за CACHE_TTL_S.

import { HttpError, jsonResponse, readJson } from './util.js';

const nowIso = () => new Date().toISOString();

const CACHE_TTL_S = 60;
const CACHE_KEY = 'https://site-settings.cache/v1';

// Ключ -> як читати/перевіряти значення. Лише ці ключі віддаються й приймаються.
const SETTINGS = {
  winterMode: {
    column: 'winter_mode',
    read: (v) => v === '1',
    write: (v) => {
      if (typeof v !== 'boolean') throw new HttpError(400, 'winterMode має бути true або false');
      return v ? '1' : '0';
    }
  }
};

async function readSettings(db) {
  const { results } = await db.prepare('SELECT key, value FROM site_settings').all();
  const stored = new Map(results.map((r) => [r.key, r.value]));
  const out = {};
  for (const [name, def] of Object.entries(SETTINGS)) out[name] = def.read(stored.get(def.column) ?? null);
  return out;
}

export async function handleGetSiteSettings(request, env) {
  const cache = caches.default;
  const cached = await cache.match(CACHE_KEY);
  if (cached) return new Response(cached.body, cached);

  const response = new Response(JSON.stringify(await readSettings(env.DB)), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${CACHE_TTL_S}` }
  });
  await cache.put(CACHE_KEY, response.clone());
  return response;
}

export async function handleUpdateSiteSettings(request, env, session) {
  const body = await readJson(request);
  const updates = Object.entries(SETTINGS).filter(([name]) => body[name] !== undefined);
  if (!updates.length) throw new HttpError(400, 'Немає що змінювати');

  const now = nowIso();
  await env.DB.batch(updates.map(([name, def]) => env.DB
    .prepare(`INSERT INTO site_settings (key, value, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4)
              ON CONFLICT(key) DO UPDATE SET value = ?2, updated_by = ?3, updated_at = ?4`)
    .bind(def.column, def.write(body[name]), session.discordId, now)));

  await caches.default.delete(CACHE_KEY);
  return jsonResponse(await readSettings(env.DB));
}
