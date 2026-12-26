-- Передача призу наступному претенденту, коли переможець відмовився.
-- declined - гравець відмовився від призу цього раунду.
ALTER TABLE raid_giveaway_rolls ADD COLUMN declined INTEGER NOT NULL DEFAULT 0;
-- До якого перекидання дійшов гравець (1, 2, ...): при нічиї кількох вибулий
-- раніше стоїть у черзі нижче, хоч би яке число йому випало. NULL - без
-- перекидання або розіграш до цієї міграції.
ALTER TABLE raid_giveaway_rolls ADD COLUMN tie_step INTEGER;
-- Час останньої зміни результатів (видача, передача, перекидання): сторінка
-- рейду бачить його в snapshot і перечитує розіграш, навіть завершений.
ALTER TABLE raid_giveaways ADD COLUMN changed_at TEXT;
