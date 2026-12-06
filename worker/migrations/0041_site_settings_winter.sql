-- Глобальні налаштування сайту (адмін-панель у профілі). Ключ-значення:
--   winter_mode - '1' вмикає зимове оформлення (Зимовий Покров) для всіх.
-- Хто й коли змінив - updated_by / updated_at.
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

-- Снігопад зимового режиму (профіль -> Налаштування): 1 - показувати, 0 - ні.
ALTER TABLE users ADD COLUMN snowfall INTEGER NOT NULL DEFAULT 1;
