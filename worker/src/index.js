import { HttpError, jsonResponse, readJson } from './util.js';
import { requireSession } from './auth.js';
import { handleGetSiteSettings, handleUpdateSiteSettings } from './site-settings.js';
import {
  handleCreateRaid,
  handleListRaids,
  handleGetRaid,
  handleUpdateRaid,
  handleLock,
  handleSetStatus,
  handleListOfficers,
  handleAddOfficer,
  handleRemoveOfficer,
  handleToggleHiddenReserves,
  handleSetPotionLog,
  handleSetRaidCooldowns,
  handleDeleteRaid,
  handlePruneOldRaids,
  handleListUnmatchedEvents,
  publicRaid,
  loadRaidOr404,
  canSeeOfficers
} from './routes/raids.js';
import {
  handleListReserves,
  handleCreateReserve,
  handleDeleteReserve,
  handleDeleteAllForPlayer,
  handleToggleReceived,
  handleOfficerAssign,
  handleUpdateBonusWeight,
  listVisibleReserves
} from './routes/reserves.js';
import { handleListAudit } from './routes/audit.js';
import { handleListTransfers, handleCreateTransfer, handleDeleteTransfer } from './routes/transfers.js';
import { handleListBonusGrants, handleCreateBonusGrant, handleDeleteBonusGrant } from './routes/bonus-grants.js';
import { handleListPenalties, handleAddPenalty, handleDeletePenalty } from './routes/penalties.js';
import {
  handleListSignups,
  handleUpsertOwnSignup,
  handleDeleteOwnSignup,
  handleOfficerSetSignupStatus,
  handleOfficerDeleteSignup,
  handleSetRaidHelperLink,
  handleRaidHelperSyncNow,
  handlePublishRaidToDiscord,
  handleListSignupCharacters
} from './routes/signups.js';
import { syncUpcomingRaids, importRaidHelperEvents } from './raid-helper.js';
import { sendDueReminders, handleListReminders, handleCreateReminder, handleDeleteReminder } from './discord-reminders.js';
import {
  getGiveawaySummary,
  handleGiveawayStats,
  getGiveawayDraftStamp,
  handleSaveGiveawayDraft,
  handleGetGiveaway,
  handleListGiveawayPrizes,
  handleListGiveawayWinners,
  handleListMyRaids,
  handleStartGiveaway,
  handleGiveawayRoll,
  handleCancelGiveaway,
  handleRerollGiveawayRound,
  handlePassGiveawayPrize,
  handleSetGiveawayDelivered,
  handleNextGiveawayRound,
  handleAddCatalogPrize,
  handleRemoveCatalogPrize
} from './giveaways.js';
import {
  handleListPenaltyTemplates,
  handleCreatePenaltyTemplate,
  handleUpdatePenaltyTemplate,
  handleDeletePenaltyTemplate,
  handleListPenaltyAudit
} from './routes/penalty-templates.js';
import {
  handleListPenaltyBattalion,
  handleAddPenaltyBattalionEntry,
  handleDeletePenaltyBattalionEntry
} from './routes/penalty-battalion.js';
import {
  handleListShardQueueDays,
  handleCreateShardQueueDay,
  handleUpdateShardQueueDay,
  handleListShardQueue,
  handleCreateShardQueueEntry,
  handleUpdateProgress,
  handleReorderShardQueue,
  handleMoveShardQueueEntryDay,
  handleDeleteShardQueueEntry,
  handleListShardQueueAudit
} from './routes/shard-queue.js';
import {
  handleListBuffQueueDays,
  handleCreateBuffQueueDay,
  handleUpdateBuffQueueDay,
  handleListBuffQueueTypes,
  handleCreateBuffQueueType,
  handleUpdateBuffQueueType,
  handleListBuffQueueBosses,
  handleUpdateBuffQueueBoss,
  handleListBuffQueue,
  handleCreateBuffQueueEntry,
  handleUpdateBuffQueueStatus,
  handleReorderBuffQueue,
  handleMoveBuffQueueEntryDay,
  handleDeleteBuffQueueEntry,
  handleListBuffQueueAudit
} from './routes/buff-queue.js';
import {
  handleDiscordCallback,
  handleGetMe,
  handleUpdatePreferences,
  handleLogout,
  handleSearchUsers,
  handleListCharacters,
  handleAddCharacter,
  handleRemoveCharacter,
  handleSetPrimaryCharacter,
  handleClearPrimaryCharacter,
  handleUpdateCharacter,
  handleAdminRemoveCharacter,
  handleListCharacterOwners,
  handleListCharacterClasses,
  handleListPrimaryCharacters,
  handleListCharacterCooldowns,
  handleListCharacterGearScores
} from './routes/auth.js';
import {
  listDefaultOfficers,
  addDefaultOfficer,
  removeDefaultOfficer,
  getUserByDiscordId,
  pruneOldRaidsIfOverLimit,
  resetCharacterCooldowns,
  countUsersByBackground,
  countUsersByTheme,
  countUsersByGearScore,
  listRaidOfficers,
  getUserCharactersJoined,
  listWeightTransfers,
  listBonusGrants,
  listShardQueueDays,
  listShardQueueEntries,
  listBuffQueueDays,
  listBuffQueueTypes,
  listActiveBuffQueueEntries
} from './db.js';

const ALLOWED_ORIGINS = ['https://wow-nostalgia.github.io', 'http://localhost:8080'];

function corsHeaders(request) {
  const origin = request.headers.get('Origin');
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    // Authorization-заголовок на кожному apiCall() змушує браузер робити
    // CORS-preflight (OPTIONS) перед КОЖНИМ GET/POST - без Max-Age це
    // повторюється щоразу на той самий URL, навіть у 10-секундному поллінгу
    // сторінки рейду. 600s - браузер кешує підтвердження preflight'а на цей
    // час і не повторює його для того самого шляху.
    'Access-Control-Max-Age': '600',
    Vary: 'Origin'
  };
}

function withCors(response, request) {
  const headers = corsHeaders(request);
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }
  return response;
}

async function routeAuth(request, env, parts) {
  const method = request.method;
  const [sub, sub2, sub3, sub4] = parts;

  if (sub === 'discord' && sub2 === 'callback' && method === 'POST') return handleDiscordCallback(request, env);
  if (sub === 'me' && !sub2 && method === 'GET') return handleGetMe(request, env);
  if (sub === 'me' && sub2 === 'preferences' && method === 'PATCH') return handleUpdatePreferences(request, env);
  if (sub === 'me' && sub2 === 'raids' && !sub3 && method === 'GET') return handleListMyRaids(env, await requireSession(env.DB, request));

  if (sub === 'me' && sub2 === 'characters') {
    if (!sub3) {
      if (method === 'GET') return handleListCharacters(request, env);
      if (method === 'POST') return handleAddCharacter(request, env);
      throw new HttpError(405, 'Метод не підтримується');
    }
    if (sub4 === 'primary' && method === 'POST') {
      return handleSetPrimaryCharacter(request, env, decodeURIComponent(sub3));
    }
    if (sub4 === 'primary' && method === 'DELETE') {
      return handleClearPrimaryCharacter(request, env);
    }
    if (!sub4 && method === 'DELETE') return handleRemoveCharacter(request, env, decodeURIComponent(sub3));
    if (!sub4 && method === 'PATCH') return handleUpdateCharacter(request, env, decodeURIComponent(sub3));
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'logout' && method === 'POST') return handleLogout(request, env);
  if (sub === 'users' && method === 'GET') return handleSearchUsers(request, env);

  throw new HttpError(404, 'Невідомий шлях');
}

// Усе, що сторінка рейду оновлює, — одним запитом замість 10 окремих
// (кожен запит — окремий запуск Worker'а в ліміт безкоштовного тарифу й
// окрема перевірка сесії в D1). Рейд читаємо один раз і далі йдемо прямо в
// db-функції — ліміт D1 рахує прочитані рядки, тож без повторних getRaid.
// Правила доступу (приховані софти) — спільний listVisibleReserves.
// Черги — лише з ?queues=1 (фронт просить їх раз на хвилину), і в черзі
// посилень лише невиконані записи: архів сторінці рейду не потрібен.
// Як і раніше: збій передач/бонусів — порожній список, збій черг — null.
async function handleRaidSnapshot(request, env, raidId, session) {
  const raid = await loadRaidOr404(env, raidId);
  const withQueues = new URL(request.url).searchParams.get('queues') === '1';
  const db = env.DB;

  const [reserves, officers, transfers, bonusGrants, shardQueue, buffQueue, giveaway, giveawayDraftAt] = await Promise.all([
    listVisibleReserves(env, raid, session),
    listRaidOfficers(db, raidId),
    listWeightTransfers(db, raidId).catch(() => []),
    listBonusGrants(db, raidId).catch(() => []),
    withQueues
      ? Promise.all([listShardQueueDays(db), listShardQueueEntries(db)])
        .then(([days, entries]) => ({ days, entries })).catch(() => null)
      : undefined,
    withQueues
      ? Promise.all([listBuffQueueDays(db), listBuffQueueTypes(db), listActiveBuffQueueEntries(db)])
        .then(([days, types, entries]) => ({ days, types, entries })).catch(() => null)
      : undefined,
    // Лише id і статус останнього розіграшу - деталі сторінка бере окремо.
    getGiveawaySummary(db, raidId).catch(() => null),
    // Чернетка розіграшу (офіцер формує призи) - позначка "скоро" на вкладці.
    getGiveawayDraftStamp(db, raid).catch(() => null)
  ]);

  // Офіцери (з персонажами) і персонажі лідера — лише лідеру й офіцерам рейду.
  const officerView = canSeeOfficers(raid, officers, session);
  const leaderCharacters = officerView ? await getUserCharactersJoined(db, raid.leader_discord_id) : null;

  return jsonResponse({
    raid: publicRaid(raid),
    reserves,
    officers: officerView ? officers : [],
    leaderCharacters,
    transfers,
    bonusGrants,
    shardQueue,
    buffQueue,
    giveaway,
    giveawayDraftAt
  });
}

async function routeRaids(request, env, parts, session) {
  const method = request.method;
  const raidId = parts[0];

  if (!raidId) {
    if (method === 'POST') return handleCreateRaid(request, env, session);
    if (method === 'GET') return handleListRaids(request, env, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  const sub = parts[1];

  if (!sub) {
    if (method === 'GET') return handleGetRaid(request, env, raidId, session);
    if (method === 'PATCH') return handleUpdateRaid(request, env, raidId, session);
    if (method === 'DELETE') return handleDeleteRaid(request, env, raidId, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'snapshot' && method === 'GET') return handleRaidSnapshot(request, env, raidId, session);
  if (sub === 'lock' && method === 'POST') return handleLock(request, env, raidId, true, session);
  if (sub === 'unlock' && method === 'POST') return handleLock(request, env, raidId, false, session);
  if (sub === 'toggle-hidden' && method === 'POST') return handleToggleHiddenReserves(request, env, raidId, session);
  if (sub === 'potion-log' && method === 'PATCH') return handleSetPotionLog(request, env, raidId, session);
  if (sub === 'cooldowns' && method === 'POST') return handleSetRaidCooldowns(request, env, raidId, session);
  // Ручні нагадування в Discord: GET заплановані, POST зараз/запланувати,
  // DELETE /reminders/{id} - скасувати.
  if (sub === 'reminders') {
    if (!parts[2] && method === 'GET') return handleListReminders(request, env, raidId, session);
    if (!parts[2] && method === 'POST') return handleCreateReminder(request, env, raidId, session);
    if (parts[2] && method === 'DELETE') return handleDeleteReminder(request, env, raidId, session, Number(parts[2]));
  }

  // Розіграш призів: /giveaway (GET стан, POST старт), /giveaway/prizes,
  // /giveaway/roll, /giveaway/cancel, /giveaway/next, /giveaway/draft (PUT),
  // /giveaway/rounds/{id}/reroll|delivered|pass.
  if (sub === 'giveaway') {
    const raid = await loadRaidOr404(env, raidId);
    const target = parts[2];
    if (!target && method === 'GET') return handleGetGiveaway(request, env, raid, session);
    if (!target && method === 'POST') return handleStartGiveaway(request, env, raid, session);
    if (target === 'prizes' && method === 'GET') return handleListGiveawayPrizes(request, env, raid, session);
    if (target === 'winners' && method === 'GET') return handleListGiveawayWinners(request, env, raid);
    if (target === 'roll' && method === 'POST') return handleGiveawayRoll(request, env, raid, session);
    if (target === 'cancel' && method === 'POST') return handleCancelGiveaway(request, env, raid, session);
    if (target === 'next' && method === 'POST') return handleNextGiveawayRound(request, env, raid, session);
    if (target === 'draft' && method === 'PUT') return handleSaveGiveawayDraft(request, env, raid, session);
    // Каталог призів (спільний для всіх рейдів; офіцери гільдії): POST додати, DELETE /catalog/{itemId}.
    if (target === 'catalog' && !parts[3] && method === 'POST') return handleAddCatalogPrize(request, env, raid, session);
    if (target === 'catalog' && parts[3] && method === 'DELETE') {
      const itemId = Number(parts[3]);
      if (!Number.isInteger(itemId)) throw new HttpError(400, 'Некоректний WoW ID');
      return handleRemoveCatalogPrize(request, env, raid, session, itemId);
    }
    if (target === 'rounds' && parts[3] && method === 'POST') {
      const roundId = Number(parts[3]);
      if (!Number.isInteger(roundId)) throw new HttpError(400, 'Некоректний раунд');
      if (parts[4] === 'reroll') return handleRerollGiveawayRound(request, env, raid, session, roundId);
      if (parts[4] === 'delivered') return handleSetGiveawayDelivered(request, env, raid, session, roundId);
      if (parts[4] === 'pass') return handlePassGiveawayPrize(request, env, raid, session, roundId);
    }
    throw new HttpError(404, 'Невідомий шлях');
  }

  // Попередній запис: /signups (GET), /signups/me (PUT/DELETE - свій запис),
  // /signups/{id} (PATCH статус / DELETE - лідер/офіцер).
  if (sub === 'signups') {
    const target = parts[2];
    if (!target && method === 'GET') return handleListSignups(request, env, raidId);
    if (target === 'characters' && method === 'GET') return handleListSignupCharacters(request, env, raidId);
    if (target === 'me' && method === 'PUT') return handleUpsertOwnSignup(request, env, raidId, session);
    if (target === 'me' && method === 'DELETE') return handleDeleteOwnSignup(request, env, raidId, session);
    const signupId = Number(target);
    if (Number.isInteger(signupId) && method === 'PATCH') return handleOfficerSetSignupStatus(request, env, raidId, signupId, session);
    if (Number.isInteger(signupId) && method === 'DELETE') return handleOfficerDeleteSignup(request, env, raidId, signupId, session);
    throw new HttpError(405, 'Метод не підтримується');
  }
  // Прив'язка до Raid-Helper: PUT /raid-helper { eventId }, POST /raid-helper/sync.
  if (sub === 'raid-helper') {
    if (!parts[2] && method === 'PUT') return handleSetRaidHelperLink(request, env, raidId, session);
    if (parts[2] === 'sync' && method === 'POST') return handleRaidHelperSyncNow(request, env, raidId, session);
    if (parts[2] === 'publish' && method === 'POST') return handlePublishRaidToDiscord(request, env, raidId, session);
    throw new HttpError(405, 'Метод не підтримується');
  }
  if (sub === 'complete' && method === 'POST') return handleSetStatus(request, env, raidId, 'completed', session);
  if (sub === 'reactivate' && method === 'POST') return handleSetStatus(request, env, raidId, 'active', session);
  if (sub === 'audit' && method === 'GET') return handleListAudit(request, env, raidId, session);

  if (sub === 'officers') {
    const discordId = parts[2];

    if (!discordId) {
      if (method === 'GET') return handleListOfficers(request, env, raidId, session);
      if (method === 'POST') return handleAddOfficer(request, env, raidId, session);
      throw new HttpError(405, 'Метод не підтримується');
    }

    if (method === 'DELETE') return handleRemoveOfficer(request, env, raidId, decodeURIComponent(discordId), session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'reserves') {
    const reserveId = parts[2];

    if (!reserveId) {
      if (method === 'GET') return handleListReserves(request, env, raidId, session);
      if (method === 'POST') return handleCreateReserve(request, env, raidId, session);
      throw new HttpError(405, 'Метод не підтримується');
    }

    if (parts[3] === 'received' && method === 'POST') {
      return handleToggleReceived(request, env, raidId, Number(reserveId), session);
    }
    if (parts[3] === 'bonus' && method === 'PATCH') {
      return handleUpdateBonusWeight(request, env, raidId, Number(reserveId), session);
    }
    if (!parts[3] && method === 'DELETE') {
      return handleDeleteReserve(request, env, raidId, Number(reserveId), session);
    }
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'players' && parts[3] === 'reserves') {
    const playerName = decodeURIComponent(parts[2] || '');
    if (method === 'DELETE') return handleDeleteAllForPlayer(request, env, raidId, playerName, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'officer' && parts[2] === 'assign' && method === 'POST') {
    return handleOfficerAssign(request, env, raidId, session);
  }

  if (sub === 'penalties') {
    // /penalties (GET список, POST застосувати шаблон), /penalties/{entryId} (DELETE)
    const entryId = parts[2] ? Number(parts[2]) : null;
    if (!entryId && method === 'GET') return handleListPenalties(request, env, raidId, session);
    if (!entryId && method === 'POST') return handleAddPenalty(request, env, raidId, session);
    if (entryId && method === 'DELETE') return handleDeletePenalty(request, env, raidId, entryId, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'transfers') {
    const fromPlayer = parts[2] ? decodeURIComponent(parts[2]) : null;
    if (!fromPlayer && method === 'GET') return handleListTransfers(request, env, raidId);
    if (!fromPlayer && method === 'POST') return handleCreateTransfer(request, env, raidId, session);
    if (fromPlayer && method === 'DELETE') return handleDeleteTransfer(request, env, raidId, fromPlayer, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'bonus-grants') {
    const playerName = parts[2] ? decodeURIComponent(parts[2]) : null;
    if (!playerName && method === 'GET') return handleListBonusGrants(request, env, raidId);
    if (!playerName && method === 'POST') return handleCreateBonusGrant(request, env, raidId, session);
    if (playerName && method === 'DELETE') return handleDeleteBonusGrant(request, env, raidId, playerName, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  throw new HttpError(404, 'Невідомий шлях');
}

async function routeShardQueue(request, env, parts, session) {
  const method = request.method;
  const [sub, sub2, sub3] = parts;

  if (sub === 'days') {
    if (!sub2) {
      if (method === 'GET') return handleListShardQueueDays(request, env);
      if (method === 'POST') return handleCreateShardQueueDay(request, env, session);
      throw new HttpError(405, 'Метод не підтримується');
    }
    if (method === 'PATCH') return handleUpdateShardQueueDay(request, env, Number(sub2), session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'entries') {
    if (!sub2) {
      if (method === 'GET') return handleListShardQueue(request, env);
      if (method === 'POST') return handleCreateShardQueueEntry(request, env, session);
      throw new HttpError(405, 'Метод не підтримується');
    }
    const entryId = Number(sub2);
    if (sub3 === 'progress' && method === 'PATCH') return handleUpdateProgress(request, env, entryId, session);
    if (sub3 === 'day' && method === 'PATCH') return handleMoveShardQueueEntryDay(request, env, entryId, session);
    if (!sub3 && method === 'DELETE') return handleDeleteShardQueueEntry(request, env, entryId, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'reorder' && method === 'PATCH') return handleReorderShardQueue(request, env, session);

  if (sub === 'audit' && method === 'GET') return handleListShardQueueAudit(request, env);

  throw new HttpError(404, 'Невідомий шлях');
}

async function routeBuffQueue(request, env, parts, session) {
  const method = request.method;
  const [sub, sub2, sub3] = parts;

  if (sub === 'days') {
    if (!sub2) {
      if (method === 'GET') return handleListBuffQueueDays(request, env);
      if (method === 'POST') return handleCreateBuffQueueDay(request, env, session);
      throw new HttpError(405, 'Метод не підтримується');
    }
    if (method === 'PATCH') return handleUpdateBuffQueueDay(request, env, Number(sub2), session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'types') {
    if (!sub2) {
      if (method === 'GET') return handleListBuffQueueTypes(request, env);
      if (method === 'POST') return handleCreateBuffQueueType(request, env, session);
      throw new HttpError(405, 'Метод не підтримується');
    }
    if (method === 'PATCH') return handleUpdateBuffQueueType(request, env, Number(sub2), session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'bosses') {
    if (!sub2 && method === 'GET') return handleListBuffQueueBosses(request, env);
    if (sub2 && method === 'PATCH') return handleUpdateBuffQueueBoss(request, env, decodeURIComponent(sub2), session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'entries') {
    if (!sub2) {
      if (method === 'GET') return handleListBuffQueue(request, env);
      if (method === 'POST') return handleCreateBuffQueueEntry(request, env, session);
      throw new HttpError(405, 'Метод не підтримується');
    }
    const entryId = Number(sub2);
    if (sub3 === 'status' && method === 'PATCH') return handleUpdateBuffQueueStatus(request, env, entryId, session);
    if (sub3 === 'day' && method === 'PATCH') return handleMoveBuffQueueEntryDay(request, env, entryId, session);
    if (!sub3 && method === 'DELETE') return handleDeleteBuffQueueEntry(request, env, entryId, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (sub === 'reorder' && method === 'PATCH') return handleReorderBuffQueue(request, env, session);

  if (sub === 'audit' && method === 'GET') return handleListBuffQueueAudit(request, env);

  throw new HttpError(404, 'Невідомий шлях');
}

async function routePenaltyTemplates(request, env, parts, session) {
  const method = request.method;
  const [id] = parts;

  if (id === 'audit' && method === 'GET') return handleListPenaltyAudit(request, env);

  if (!id) {
    if (method === 'GET') return handleListPenaltyTemplates(request, env, session);
    if (method === 'POST') return handleCreatePenaltyTemplate(request, env, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (method === 'PUT') return handleUpdatePenaltyTemplate(request, env, Number(id), session);
  if (method === 'DELETE') return handleDeletePenaltyTemplate(request, env, Number(id), session);
  throw new HttpError(405, 'Метод не підтримується');
}

async function routePenaltyBattalion(request, env, parts, session) {
  const method = request.method;
  const [id] = parts;

  if (!id) {
    if (method === 'GET') return handleListPenaltyBattalion(request, env, session);
    if (method === 'POST') return handleAddPenaltyBattalionEntry(request, env, session);
    throw new HttpError(405, 'Метод не підтримується');
  }

  if (method === 'DELETE') return handleDeletePenaltyBattalionEntry(request, env, Number(id), session);
  throw new HttpError(405, 'Метод не підтримується');
}

// Один хардкодований Discord ID власника сайту (env var, не секрет) —
// без повноцінної системи ролей. Дає змогу примусово звільнити персонажа,
// якщо хтось помилково застовпив чужого (унікальність — first-come, без
// підтверджень, тож конфлікти можливі й мають мати ручний вихід).
async function routeAdmin(request, env, parts, session) {
  if (session.discordId !== env.ADMIN_DISCORD_ID) throw new HttpError(403, 'Лише адміністратор сайту');

  const method = request.method;
  const [sub, sub2] = parts;

  if (sub === 'characters' && sub2 && method === 'DELETE') {
    return handleAdminRemoveCharacter(request, env, decodeURIComponent(sub2), session);
  }

  if (sub === 'raids' && sub2 && method === 'DELETE') {
    return handleDeleteRaid(request, env, decodeURIComponent(sub2), session);
  }

  if (sub === 'prune-old-raids' && method === 'POST') {
    return handlePruneOldRaids(request, env, session);
  }

  if (sub === 'site-settings' && !sub2 && method === 'PUT') {
    return handleUpdateSiteSettings(request, env, session);
  }

  if (sub === 'theme-stats' && !sub2 && method === 'GET') {
    return jsonResponse(await countUsersByTheme(env.DB));
  }

  if (sub === 'gear-score-stats' && !sub2 && method === 'GET') {
    return jsonResponse(await countUsersByGearScore(env.DB));
  }

  if (sub === 'background-stats' && !sub2 && method === 'GET') {
    return jsonResponse(await countUsersByBackground(env.DB));
  }

  if (sub === 'default-officers') {
    if (!sub2) {
      if (method === 'GET') return jsonResponse(await listDefaultOfficers(env.DB));
      if (method === 'POST') {
        const body = await readJson(request);
        const discordId = String(body.discordId || '').trim();
        if (!discordId) throw new HttpError(400, 'Потрібен discordId');
        const user = await getUserByDiscordId(env.DB, discordId);
        if (!user) throw new HttpError(404, 'Користувача не знайдено');
        return jsonResponse(await addDefaultOfficer(env.DB, discordId), 201);
      }
    }
    if (sub2 && method === 'DELETE') {
      return jsonResponse(await removeDefaultOfficer(env.DB, decodeURIComponent(sub2)));
    }
  }

  throw new HttpError(404, 'Невідомий шлях');
}

async function route(request, env) {
  const url = new URL(request.url);
  const parts = url.pathname.replace(/^\/+|\/+$/g, '').split('/');

  if (parts[0] !== 'api' || parts[1] !== 'v1') {
    throw new HttpError(404, 'Невідомий шлях');
  }

  if (parts[2] === 'auth') return routeAuth(request, env, parts.slice(3));

  // Публічний (без логіну) - глобальні налаштування сайту (зимовий режим).
  if (parts[2] === 'site' && parts[3] === 'settings' && request.method === 'GET') {
    return handleGetSiteSettings(request, env);
  }

  // Публічна статистика розіграшів (сторінка "Гільдійська аналітика").
  if (parts[2] === 'giveaways' && parts[3] === 'stats' && request.method === 'GET') {
    return handleGiveawayStats(request, env);
  }

  // Публічний (без логіну) — для тултіпів "ім'я основного персонажа/акаунту"
  // у статичній аналітиці й таблиці гравців рейду.
  if (parts[2] === 'characters' && parts[3] === 'owners' && request.method === 'GET') {
    return handleListCharacterOwners(request, env);
  }

  // Публічний (без логіну) — класи з профілю для персонажів, яких нема в логах.
  if (parts[2] === 'characters' && parts[3] === 'classes' && request.method === 'GET') {
    return handleListCharacterClasses(request, env);
  }

  // Публічний (без логіну) — для бейджа "Основний" у статичній аналітиці.
  if (parts[2] === 'characters' && parts[3] === 'primary' && request.method === 'GET') {
    return handleListPrimaryCharacters(request, env);
  }

  // КД персонажів - лише офіцерам (Рейтинг DPS -> "Гравець", вкладка "Лог").
  if (parts[2] === 'characters' && parts[3] === 'cooldowns' && request.method === 'GET') {
    return handleListCharacterCooldowns(request, env);
  }

  // GearScore персонажів - Рейтинг DPS -> "Гравець", усім залогіненим.
  if (parts[2] === 'characters' && parts[3] === 'gear-scores' && request.method === 'GET') {
    return handleListCharacterGearScores(request, env);
  }

  // Нерозпізнані рейди з Discord (Raid-Helper) - гільдійським офіцерам.
  if (parts[2] === 'raid-helper' && parts[3] === 'unmatched' && request.method === 'GET') {
    return handleListUnmatchedEvents(request, env, await requireSession(env.DB, request));
  }

  if (parts[2] === 'raids') {
    const session = await requireSession(env.DB, request);
    return routeRaids(request, env, parts.slice(3), session);
  }

  if (parts[2] === 'admin') {
    const session = await requireSession(env.DB, request);
    return routeAdmin(request, env, parts.slice(3), session);
  }

  if (parts[2] === 'shard-queue') {
    const session = await requireSession(env.DB, request);
    return routeShardQueue(request, env, parts.slice(3), session);
  }

  if (parts[2] === 'penalty-battalion') {
    const session = await requireSession(env.DB, request);
    return routePenaltyBattalion(request, env, parts.slice(3), session);
  }

  if (parts[2] === 'penalty-templates') {
    const session = await requireSession(env.DB, request);
    return routePenaltyTemplates(request, env, parts.slice(3), session);
  }

  if (parts[2] === 'buff-queue') {
    const session = await requireSession(env.DB, request);
    return routeBuffQueue(request, env, parts.slice(3), session);
  }

  throw new HttpError(404, 'Невідомий шлях');
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    try {
      const response = await route(request, env);
      return withCors(response, request);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (!(err instanceof HttpError)) console.error(err);
      return withCors(jsonResponse({ error: err.message || 'Внутрішня помилка сервера' }, status), request);
    }
  },

  async scheduled(event, env, ctx) {
    if (event.cron === WEEKLY_RESET_CRON) {
      ctx.waitUntil(runWeeklyCooldownReset(env, new Date(event.scheduledTime)));
      return;
    }
    if (event.cron === RAID_REMINDER_CRON) {
      ctx.waitUntil(sendDueReminders(env, new Date(event.scheduledTime))
        .catch((err) => console.error('[reminder] cron failed', err)));
      return;
    }
    if (event.cron === RAID_HELPER_SYNC_CRON) {
      // Спершу нові рейди з Discord, потім записи прив'язаних.
      const now = new Date(event.scheduledTime);
      ctx.waitUntil((async () => {
        await importRaidHelperEvents(env, now).catch((err) => console.error('[raid-helper] import failed', err));
        await syncUpcomingRaids(env, now).catch((err) => console.error('[raid-helper] cron failed', err));
      })());
      return;
    }
    ctx.waitUntil(
      pruneOldRaidsIfOverLimit(env.DB).catch((err) => console.error('[prune] scheduled run failed', err))
    );
  }
};

// Щотижневе оновлення КД рейдів - п'ятниця 04:00 за Києвом. Cron у Cloudflare
// лише в UTC, а Київ то UTC+2 (зима), то UTC+3 (літо), тож тригер стоїть на
// обидва варіанти (п'ятниця 01:00 і 02:00 UTC, wrangler.toml), а скидає лише
// той запуск, коли в Києві справді 04:00. Має збігатися з wrangler.toml.
// День тижня - лише назвою: у Cloudflare 1 = неділя, тож "5" - це четвер.
const WEEKLY_RESET_CRON = '0 1,2 * * fri';
// Підтягування записів з Raid-Helper (worker/src/raid-helper.js). Має
// збігатися з wrangler.toml.
const RAID_HELPER_SYNC_CRON = '*/10 * * * *';
// Нагадування в Discord за 15 хв до рейду (worker/src/discord-reminders.js).
const RAID_REMINDER_CRON = '*/5 * * * *';

function kyivHour(date) {
  return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', hour: '2-digit', hourCycle: 'h23' }).format(date));
}

async function runWeeklyCooldownReset(env, now) {
  if (kyivHour(now) !== 4) return;
  try {
    const changed = await resetCharacterCooldowns(env.DB);
    console.log(`[cooldowns] weekly reset: ${changed} characters`);
  } catch (err) {
    console.error('[cooldowns] weekly reset failed', err);
  }
}
