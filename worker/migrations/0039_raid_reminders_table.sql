-- Ручні нагадування про рейд у Discord (worker/src/discord-reminders.js):
-- лідер/офіцер рейду надсилає зараз або планує на час (send_at); cron шле
-- ті, чий час настав. Незалежні від автоматичного нагадування за 15 хв
-- (raids.reminder_sent_at). raids.reminder_note / reminder_manual_at з 0038
-- більше не використовуються.
CREATE TABLE IF NOT EXISTS raid_reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  raid_id TEXT NOT NULL REFERENCES raids(id) ON DELETE CASCADE,
  send_at TEXT NOT NULL,
  note TEXT,
  color INTEGER NOT NULL,
  created_by TEXT NOT NULL,
  created_by_discord_id TEXT,
  created_at TEXT NOT NULL,
  sent_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_raid_reminders_due ON raid_reminders(sent_at, send_at);
CREATE INDEX IF NOT EXISTS idx_raid_reminders_raid ON raid_reminders(raid_id);
