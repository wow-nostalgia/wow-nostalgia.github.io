-- Чернетка розіграшу рейду: офіцер почав формувати призи, але ще не стартував.
-- Поки рядок є, гравці бачать позначку "розіграш скоро" на вкладці
-- "Лудоманія" і умови участі зі своїм статусом. Один рядок на рейд (хто з
-- офіцерів зберіг останнім). Старт розіграшу або порожній список призів
-- видаляють рядок.
CREATE TABLE IF NOT EXISTS raid_giveaway_drafts (
  raid_id TEXT PRIMARY KEY REFERENCES raids(id) ON DELETE CASCADE,
  prizes TEXT NOT NULL,
  criteria TEXT NOT NULL,
  updated_by TEXT,
  updated_by_discord_id TEXT,
  updated_at TEXT NOT NULL
);
