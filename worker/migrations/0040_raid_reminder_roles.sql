-- Ролі, які пінгує ручне нагадування (ID через кому; NULL - без пінгу).
-- Список дозволених ролей - REMINDER_ROLES у worker/src/discord-reminders.js.
ALTER TABLE raid_reminders ADD COLUMN roles TEXT;
