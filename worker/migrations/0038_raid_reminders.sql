-- Нагадування про рейд у Discord (вебхук каналу, worker/src/discord-reminders.js):
--   reminder_note    - приписка до нагадування ("фул дпс" тощо), задає лідер/офіцер рейду;
--   reminder_sent_at - коли пішло автоматичне нагадування (щоб cron не слав двічі);
--   reminder_manual_at - останнє ручне надсилання (захист від подвійного кліку).
ALTER TABLE raids ADD COLUMN reminder_note TEXT;
ALTER TABLE raids ADD COLUMN reminder_sent_at TEXT;
ALTER TABLE raids ADD COLUMN reminder_manual_at TEXT;
