// Попередній запис на рейд - спільний модуль для сторінки рейду (вкладка
// "Попередній запис") і календаря (кнопка "Записатись" у панелі дня).
//
// Вигляд і правила - за зразком Raid-Helper (docs/Raid-Helper — Documentation):
// - шапка: лідер, дата, час, відлік, "Записано N/25 (+M)" (M - лавка,
//   запізнюсь, під питанням; відсутні не рахуються);
// - лічильники ролей (Танки/Хіли/Рендж/Мілі) - лише візуальні;
// - колонки: "Танк" (усі танк-спеки) і класи, заголовок класу - лише якщо в
//   ньому хтось є; у рядку - іконка спеку, номер запису, персонаж;
// - рядки внизу: Лавка запасних, Запізнюсь, Під питанням, Відсутні;
// - ліміт (10 чи 25 за складністю рейду) лише показується: записи основи понад
//   ліміт позначені "понад ліміт".
//
// Залежить від: ui-shared.js (openModal, closeModal, onModalCancel,
// setModalBusy, showMessageModal, applyAutoTooltip, kyivDateKey, kyivTimeKey,
// raidStartIso), raid-manager-shared.js (apiCall), auth-shared.js
// (getSessionToken), wow-specs.js (SIGNUP_CLASSES, signupSpecLabel,
// signupSpecInfo, signupIconUrl, GS-чіпи). Опційно: name-translations.js
// (translateClass, translateSpec), wow-class-colors.js (WOW_CLASS_COLORS).

// Ліміт основи - розмір рейду з його складності ("10N", "25H"...). Подія
// (isEventRaid) - без ліміту: null.
function signupLimit(raid) {
  if (isEventRaid(raid)) return null;
  return parseInt(raid?.difficulty, 10) === 10 ? 10 : 25;
}

// "N/25 (+M)" - чи "N (+M)" для події без ліміту.
function signupCountText(raid, signed, extra) {
  const limit = signupLimit(raid);
  return `${signed}${limit ? `/${limit}` : ''}${extra ? ` (+${extra})` : ''}`;
}

// Статуси в записі на подію: без лавки й запізнення - там немає складу.
const EVENT_SIGNUP_STATUSES = ['signed', 'tentative', 'absent'];

// Порядок колонок - як у шаблоні WoW Raid-Helper (танки окремою колонкою).
const SIGNUP_COLUMN_ORDER = ['Tank', 'Death Knight', 'Warrior', 'Druid', 'Paladin', 'Rogue', 'Hunter', 'Mage', 'Warlock', 'Priest', 'Shaman'];

const SIGNUP_ROLES = [
  { key: 'tank', label: 'Танки', icon: 'ability_warrior_defensivestance' },
  { key: 'healer', label: 'Хіли', icon: 'spell_holy_holybolt' },
  { key: 'ranged', label: 'Рендж', icon: 'ability_marksmanship' },
  { key: 'melee', label: 'Мілі', icon: 'ability_meleedamage' }
];

const SIGNUP_STATUS_LABELS = {
  signed: 'Буду',
  late: 'Запізнюсь',
  tentative: 'Під питанням',
  bench: 'Лавка запасних',
  absent: 'Відсутній'
};

// Рядки під колонками (порядок як у Raid-Helper).
const SIGNUP_EXTRA_GROUPS = [
  { status: 'bench', label: 'Лавка запасних' },
  { status: 'late', label: 'Запізнюсь' },
  { status: 'tentative', label: 'Під питанням' },
  { status: 'absent', label: 'Відсутні' }
];

function signupClassLabel(cls) {
  if (cls === 'Tank') return 'Танк';
  return typeof translateClass === 'function' ? translateClass(cls) : cls;
}

// Ім'я запису: персонаж, а для запису з Discord без обраного персонажа - нік.
function signupDisplayName(signup) {
  return signup.character_name || signup.owner_display_name || signup.discord_name || '—';
}

function signupClassColor(cls) {
  return (typeof WOW_CLASS_COLORS !== 'undefined' && WOW_CLASS_COLORS[cls]) || '';
}

function isSignupClosed(raid) {
  if (raid.status === 'completed') return true;
  return Boolean(raid.starts_at) && Date.now() >= Date.parse(raid.starts_at);
}

// "завтра" / "через 5 днів" / "через 3 години" / "2 дні тому". Дні рахуємо за
// київським календарем, а не по 24 години: рейд завтра о 20:00 - "завтра",
// навіть якщо до нього 44 години.
function signupCountdownText(raid) {
  const start = raidStartIso(raid);
  const rtf = new Intl.RelativeTimeFormat('uk', { numeric: 'auto' });
  const dayMs = (key) => { const [y, m, d] = key.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const dayDiff = Math.round((dayMs(kyivDateKey(start)) - dayMs(kyivDateKey(new Date()))) / 864e5);
  if (dayDiff !== 0) return rtf.format(dayDiff, 'day');
  const diff = Date.parse(start) - Date.now();
  if (Math.abs(diff) >= 36e5) return rtf.format(Math.round(diff / 36e5), 'hour');
  return rtf.format(Math.round(diff / 6e4), 'minute');
}

function signupEntryLabel(signup) {
  const who = signup.owner_display_name || (signup.character_name ? signup.discord_name : '');
  const classSpec = signup.class ? ` - ${signupClassLabel(signup.class)}, ${signupSpecLabel(signup.spec)}` : '';
  const noChar = signup.character_name ? '' : ' · з Discord, персонаж не обраний';
  return `${signupDisplayName(signup)}${classSpec}${who ? ` (${who})` : ''}${noChar}`;
}

// Кнопка з розділеним списком (як "Рейди ▾" у навбарі): основна дія +
// стрілка з другорядними (напр. скасування). items: [{ label, danger, onClick }].
function createSplitButton({ label, onClick, items, disabled = false, toggleLabel = 'Інші дії' }) {
  const wrap = document.createElement('div');
  wrap.className = 'split-btn';
  const main = document.createElement('button');
  main.type = 'button';
  main.className = 'compare-btn split-btn__main';
  main.textContent = label;
  main.disabled = disabled;
  main.addEventListener('click', onClick);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'compare-btn split-btn__toggle';
  toggle.setAttribute('aria-haspopup', 'menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', toggleLabel);
  toggle.disabled = disabled;
  const menu = document.createElement('div');
  menu.className = 'split-btn__menu';
  menu.setAttribute('role', 'menu');

  const setOpen = (open) => {
    wrap.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  const onOutside = (event) => {
    if (!wrap.isConnected) { document.removeEventListener('click', onOutside); return; }
    if (!wrap.contains(event.target)) setOpen(false);
  };
  document.addEventListener('click', onOutside);
  wrap.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && wrap.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });
  toggle.addEventListener('click', () => setOpen(!wrap.classList.contains('is-open')));

  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `split-btn__item${item.danger ? ' split-btn__item--danger' : ''}`;
    btn.setAttribute('role', 'menuitem');
    btn.textContent = item.label;
    btn.addEventListener('click', () => { setOpen(false); item.onClick(); });
    menu.appendChild(btn);
  });
  wrap.append(main, toggle, menu);
  return wrap;
}

// Рядок стану синхронізації з Raid-Helper + (офіцерам) прив'язка/оновлення.
// Лише офіцерам; унизу вкладки - другорядне для гравців.
function renderRaidHelperBar(root, { raid, officer, onChange, onRaidChange }) {
  if (!officer || isEventRaid(raid)) return;
  const bar = document.createElement('div');
  bar.className = 'signup-rh';
  const text = document.createElement('span');
  text.className = 'signup-rh-text';
  if (raid.rh_event_id) {
    const synced = raid.rh_synced_at
      ? `оновлено ${kyivTimeKey(raid.rh_synced_at)}`
      : 'ще не оновлювалось';
    text.textContent = `Синхронізовано з Discord (Raid-Helper) · ${synced}`;
  } else {
    text.textContent = "Не прив'язано до Discord (Raid-Helper).";
  }
  bar.appendChild(text);
  if (raid.rh_sync_error) {
    const err = document.createElement('span');
    err.className = 'signup-rh-error';
    err.textContent = `Помилка синхронізації: ${raid.rh_sync_error}`;
    bar.appendChild(err);
  }

  if (officer) {
    const busy = (on) => bar.querySelectorAll('button, input').forEach((el) => { el.disabled = on; });
    const call = async (method, path, body, after) => {
      busy(true);
      try {
        const result = await apiCall(method, path, { token: getSessionToken(), body });
        if (onRaidChange) await onRaidChange();
        onChange(result.signups);
        if (after) after(result);
      } catch (err) {
        busy(false);
        showMessageModal(err.message);
      }
    };
    if (raid.rh_event_id) {
      bar.appendChild(createSplitButton({
        label: 'Оновити зараз',
        toggleLabel: 'Інші дії з синхронізацією',
        onClick: () => call('POST', `/raids/${raid.id}/raid-helper/sync`, undefined, (r) => {
          if (r.skipped) showMessageModal(`Пропущено записів з невідомим класом/спеком: ${r.skipped}`);
        }),
        items: [{ label: "Відв'язати від Discord", danger: true, onClick: () => call('PUT', `/raids/${raid.id}/raid-helper`, { eventId: '' }) }]
      }));
    } else {
      const form = document.createElement('form');
      form.className = 'signup-rh-form';
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.placeholder = 'ID рейду Raid-Helper';
      input.setAttribute('aria-label', 'ID рейду Raid-Helper (ID повідомлення в Discord)');
      const link = document.createElement('button');
      link.type = 'submit';
      link.className = 'compare-btn';
      link.textContent = "Прив'язати";
      form.append(input, link);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        call('PUT', `/raids/${raid.id}/raid-helper`, { eventId: input.value.trim() }, (r) => {
          const lines = [`Прив'язано. Відправлено в Discord записів із сайту: ${r.pushed}.`];
          if (r.failed.length) lines.push(`Не вдалося відправити (записи зникли з сайту): ${r.failed.join('; ')}`);
          showMessageModal(lines.join(' '));
        });
      });
      bar.appendChild(form);
      // Рейд без прив'язки (створений до синхронізації чи публікація не
      // вдалась) - створити його в Discord.
      if (raid.status !== 'completed') {
        const publish = document.createElement('button');
        publish.type = 'button';
        publish.className = 'compare-btn';
        publish.textContent = 'Опублікувати в Discord';
        publish.addEventListener('click', () => call('POST', `/raids/${raid.id}/raid-helper/publish`, undefined, (r) => {
          const lines = [`Опубліковано в Discord. Відправлено записів із сайту: ${r.pushed}.`];
          if (r.failed.length) lines.push(`Не вдалося відправити (записи зникли з сайту): ${r.failed.join('; ')}`);
          showMessageModal(lines.join(' '));
        }));
        bar.appendChild(publish);
      }
    }
  }
  root.appendChild(bar);
}

// --- Підказка над записом: персонажі гравця ---
// Одна спільна підказка з position: fixed (як #raidBtnTooltip у ui-shared.js:
// не обрізається overflow батьків), але з таблицею замість тексту.

let signupTipEl = null;

function showSignupTip(anchor, content) {
  if (!signupTipEl) {
    signupTipEl = document.createElement('div');
    signupTipEl.className = 'signup-tip';
    signupTipEl.setAttribute('role', 'tooltip');
    signupTipEl.hidden = true;
    document.body.appendChild(signupTipEl);
  }
  if (typeof moveTooltipNear === 'function') moveTooltipNear(signupTipEl, anchor);
  signupTipEl.replaceChildren(content);
  signupTipEl.hidden = false;
  const rect = anchor.getBoundingClientRect();
  const tip = signupTipEl.getBoundingClientRect();
  let x = rect.left + rect.width / 2 - tip.width / 2;
  let y = rect.top - tip.height - 8;
  if (y < 0) y = rect.bottom + 8;
  x = Math.max(4, Math.min(x, window.innerWidth - tip.width - 4));
  signupTipEl.style.left = `${x}px`;
  signupTipEl.style.top = `${y}px`;
}

function hideSignupTip() {
  if (signupTipEl) signupTipEl.hidden = true;
}

function bindSignupCharactersTip(el, build) {
  el.addEventListener('mouseenter', () => showSignupTip(el, build()));
  el.addEventListener('mouseleave', hideSignupTip);
  el.addEventListener('focus', () => showSignupTip(el, build()));
  el.addEventListener('blur', hideSignupTip);
}

// Порядок - як на "Рейтинг DPS" -> "Гравець": за очками (найкращий спек
// персонажа в даних гільдії) від більших; персонажі поза даними - в кінці.
function sortSignupCharacters(list) {
  const score = (c) => signupGuildClassMap?.get(c.name)?.score ?? -1;
  return [...list].sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name, 'uk'));
}

function buildSignupCharactersTip(signup, chars, { overLimit, officer }) {
  const box = document.createElement('div');
  // chars: null - ще вантажиться; [] - персонажів немає (owner_display_name
  // є лише в гравців, зареєстрованих на сайті).
  if (!chars || !chars.length) {
    const p = document.createElement('div');
    p.className = 'signup-tip-note';
    const who = signupDisplayName(signup);
    p.textContent = !chars ? `${who} - завантаження...`
      : signup.owner_display_name ? `${who} - немає персонажів на сайті` : `${who} - немає на сайті`;
    box.appendChild(p);
  } else {
    const table = document.createElement('table');
    table.className = 'signup-tip-table';
    // КД ведуться лише для ЦЛК і РС - в інших рейдах воркер віддає cd: null.
    const showCd = chars.some((c) => c.cd !== null);
    table.innerHTML = `<thead><tr><th>Персонаж</th><th>GS</th>${showCd ? '<th>КД</th>' : ''}</tr></thead>`;
    const tbody = document.createElement('tbody');
    sortSignupCharacters(chars).forEach((c) => {
      const tr = document.createElement('tr');
      const isCurrent = Boolean(signup.character_name) && c.name.toLocaleLowerCase('uk') === signup.character_name.toLocaleLowerCase('uk');
      if (isCurrent) tr.className = 'signup-tip-current';
      const cls = signupGuildClassMap?.get(c.name)?.cls;
      const name = document.createElement('td');
      name.textContent = c.name;
      name.style.color = signupClassColor(cls) || 'var(--color-text-faint)';
      // GS по спеках; у персонажа, яким записався, - підсвічений спек запису.
      // Старий GS одним числом - лише в персонажів без класу.
      const gs = document.createElement('td');
      const chips = createGearScoreChips(c.gearScores, { cls, highlightSpec: isCurrent ? signup.spec : null, tooltips: false });
      if (chips) gs.appendChild(chips);
      else gs.textContent = c.gs == null ? '—' : c.gs.toFixed(1);
      const cd = document.createElement('td');
      // Octicon check, як у колонках КД на "Рейтинг DPS".
      if (c.cd) {
        cd.className = 'signup-tip-cd';
        cd.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-label="Є КД"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>';
      } else {
        cd.textContent = '—';
      }
      tr.append(name, gs);
      if (showCd) tr.appendChild(cd);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    box.appendChild(table);
  }
  const notes = [overLimit ? 'Понад ліміт' : '', officer ? 'Клікни, щоб змінити' : ''].filter(Boolean);
  notes.forEach((text) => {
    const n = document.createElement('div');
    n.className = 'signup-tip-note';
    n.textContent = text;
    box.appendChild(n);
  });
  return box;
}

// --- Вигляд записаних (вкладка "Попередній запис") ---

// opts: { raid, signups, officer, myDiscordId, onChange(newSignups) }
function renderSignupRoster(root, opts) {
  // characters: { discordId: [{ name, gs, cd }] } - GET /raids/:id/signups/characters.
  const { raid, signups, officer, myDiscordId, onChange, onRaidChange, characters } = opts;
  // Перемальовка прибирає елемент під курсором - mouseleave вже не прийде.
  hideSignupTip();
  root.innerHTML = '';

  const main = signups.filter((s) => s.status === 'signed');
  const extraCount = signups.filter((s) => ['late', 'tentative', 'bench'].includes(s.status)).length;
  // Понад ліміт - основа після перших 10/25 за номером запису.
  const limit = signupLimit(raid);
  const event = isEventRaid(raid);
  const overLimitIds = new Set(limit ? main.slice(limit).map((s) => s.id) : []);

  // Шапка.
  const head = document.createElement('div');
  head.className = 'signup-head';
  // Лідер, дата й час - уже в чипах угорі сторінки рейду, тут не дублюємо.
  const metaItems = [
    ['Записано', signupCountText(raid, main.length, extraCount)],
    ['Початок', signupCountdownText(raid)]
  ];
  metaItems.forEach(([label, value]) => {
    const item = document.createElement('div');
    item.className = 'signup-meta';
    const l = document.createElement('span');
    l.className = 'signup-meta-label';
    l.textContent = label;
    const v = document.createElement('span');
    v.className = 'signup-meta-value';
    v.textContent = value;
    if (label === 'Записано' && limit && main.length > limit) v.classList.add('signup-meta-value--over');
    item.append(l, v);
    head.appendChild(item);
  });
  // Шапка й дії - в одному рядку (дії праворуч), на вузькому екрані дії
  // переносяться під шапку.
  const top = document.createElement('div');
  top.className = 'signup-top';
  top.appendChild(head);
  root.appendChild(top);

  // Мій запис + кнопки.
  const mine = signups.find((s) => s.discord_id === myDiscordId);
  const actions = document.createElement('div');
  actions.className = 'signup-actions';
  const closed = isSignupClosed(raid);
  if (mine) {
    const my = document.createElement('span');
    my.className = 'signup-my';
    my.textContent = event
      ? `Твій запис: ${SIGNUP_STATUS_LABELS[mine.status]}`
      : `Твій запис: ${mine.character_name || 'персонаж не обраний'} · ${signupSpecLabel(mine.spec)} · ${SIGNUP_STATUS_LABELS[mine.status]}`;
    actions.appendChild(my);
  }
  const openModalForMe = () => openSignupModal({ raid, signups, myDiscordId, onSaved: onChange });
  if (mine) {
    // Скасування - другорядна дія, у списку під стрілкою.
    const split = createSplitButton({
      label: 'Змінити запис',
      toggleLabel: 'Інші дії із записом',
      disabled: closed,
      onClick: openModalForMe,
      items: [{
        label: 'Скасувати запис',
        danger: true,
        onClick: async () => {
          split.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          try {
            onChange(await apiCall('DELETE', `/raids/${raid.id}/signups/me`, { token: getSessionToken() }));
          } catch (err) {
            split.querySelectorAll('button').forEach((b) => { b.disabled = false; });
            showMessageModal(err.message);
          }
        }
      }]
    });
    split.querySelector('.split-btn__main').classList.add('signup-sign-btn');
    actions.appendChild(split);
  } else {
    const signBtn = document.createElement('button');
    signBtn.type = 'button';
    signBtn.className = 'compare-btn signup-sign-btn';
    signBtn.textContent = 'Записатись';
    signBtn.disabled = closed;
    signBtn.addEventListener('click', openModalForMe);
    actions.appendChild(signBtn);
  }
  if (closed) {
    const note = document.createElement('span');
    note.className = 'signup-closed-note';
    // Коротко (вміщається праворуч від шапки); пояснення - у підказці.
    const what = event ? 'Подія' : 'Рейд';
    note.textContent = raid.status === 'completed' ? `${what} завершено - запис закрито` : (event ? 'Подія почалась - запис закрито' : 'Рейд почався - запис закрито');
    if (raid.status !== 'completed') {
      note.setAttribute('aria-label', 'Зміни в записі тепер вносить лідер або офіцер рейду');
      applyAutoTooltip(note);
    }
    actions.appendChild(note);
  }
  top.appendChild(actions);

  if (event) {
    renderEventSignupList(root, { signups, officer, myDiscordId, raid, onChange });
    return;
  }

  // Лічильники ролей (лише основа).
  const roles = document.createElement('div');
  roles.className = 'signup-roles';
  SIGNUP_ROLES.forEach((role) => {
    const count = main.filter((s) => signupSpecInfo(s.class, s.spec).role === role.key).length;
    const item = document.createElement('span');
    item.className = 'signup-role';
    item.innerHTML = `<img src="${signupIconUrl(role.icon)}" alt="" width="18" height="18">`;
    item.append(`${role.label} `);
    const b = document.createElement('b');
    b.textContent = String(count);
    item.appendChild(b);
    roles.appendChild(item);
  });
  root.appendChild(roles);

  const entry = (s) => {
    const { icon } = signupSpecInfo(s.class, s.spec);
    const el = document.createElement(officer ? 'button' : 'span');
    if (officer) el.type = 'button';
    el.className = 'signup-entry';
    if (overLimitIds.has(s.id)) el.classList.add('signup-entry--over');
    if (s.discord_id === myDiscordId) el.classList.add('signup-entry--mine');
    const img = document.createElement('img');
    img.src = signupIconUrl(icon);
    img.alt = '';
    img.width = 16;
    img.height = 16;
    const pos = document.createElement('span');
    pos.className = 'signup-pos';
    pos.textContent = String(s.position);
    const name = document.createElement('span');
    name.className = 'signup-name';
    name.textContent = signupDisplayName(s);
    if (!s.character_name) name.classList.add('signup-name--discord');
    const color = signupClassColor(s.class);
    if (color) name.style.color = color;
    el.append(img, pos, name);
    el.setAttribute('aria-label', `${signupEntryLabel(s)}${overLimitIds.has(s.id) ? ' - понад ліміт' : ''}${officer ? '. Клікни, щоб змінити' : ''}`);
    // Підказка - таблиця персонажів гравця (GS, КД цього рейду).
    bindSignupCharactersTip(el, () => buildSignupCharactersTip(s, characters ? (characters[s.discord_id] || []) : null, {
      overLimit: overLimitIds.has(s.id), officer
    }));
    if (officer) el.addEventListener('click', () => openOfficerSignupModal({ raid, signup: s, onSaved: onChange }));
    return el;
  };

  // Колонки основи.
  const columns = new Map(SIGNUP_COLUMN_ORDER.map((c) => [c, []]));
  main.forEach((s) => {
    const col = signupSpecInfo(s.class, s.spec).role === 'tank' ? 'Tank' : s.class;
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col).push(s);
  });
  const grid = document.createElement('div');
  grid.className = 'signup-columns';
  columns.forEach((list, col) => {
    if (!list.length) return;
    const column = document.createElement('div');
    column.className = 'signup-column';
    const h = document.createElement('div');
    h.className = 'signup-column-head';
    const icon = col === 'Tank' ? 'ability_warrior_defensivestance' : SIGNUP_CLASSES[col]?.icon;
    if (icon) h.innerHTML = `<img src="${signupIconUrl(icon)}" alt="" width="18" height="18">`;
    const title = document.createElement('span');
    title.textContent = `${signupClassLabel(col)} (${list.length})`;
    if (col !== 'Tank' && signupClassColor(col)) title.style.color = signupClassColor(col);
    h.appendChild(title);
    column.appendChild(h);
    list.forEach((s) => column.appendChild(entry(s)));
    grid.appendChild(column);
  });
  if (!main.length) {
    const empty = document.createElement('p');
    empty.className = 'signup-empty';
    empty.textContent = 'Ще ніхто не записався.';
    grid.appendChild(empty);
  }
  root.appendChild(grid);

  // Лавка / Запізнюсь / Під питанням / Відсутні.
  SIGNUP_EXTRA_GROUPS.forEach(({ status, label }) => {
    const list = signups.filter((s) => s.status === status);
    if (!list.length) return;
    const row = document.createElement('div');
    row.className = 'signup-extra';
    const l = document.createElement('span');
    l.className = 'signup-extra-label';
    l.textContent = `${label} (${list.length}):`;
    row.appendChild(l);
    list.forEach((s) => row.appendChild(entry(s)));
    root.appendChild(row);
  });

  renderRaidHelperBar(root, { raid, officer, onChange, onRaidChange });
}

// Подія: записані - один список за номером запису (ім'я з профілю сайту),
// нижче - "Під питанням" / "Відсутні". Офіцер клікає запис, щоб змінити.
function renderEventSignupList(root, { signups, officer, myDiscordId, raid, onChange }) {
  const entry = (s) => {
    const el = document.createElement(officer ? 'button' : 'span');
    if (officer) {
      el.type = 'button';
      el.addEventListener('click', () => openOfficerSignupModal({ raid, signup: s, onSaved: onChange }));
    }
    el.className = 'signup-entry';
    if (s.discord_id === myDiscordId) el.classList.add('signup-entry--mine');
    const pos = document.createElement('span');
    pos.className = 'signup-pos';
    pos.textContent = String(s.position);
    const name = document.createElement('span');
    name.className = 'signup-name';
    name.textContent = signupDisplayName(s);
    el.append(pos, name);
    if (officer) {
      el.setAttribute('aria-label', 'Клікни, щоб змінити');
      applyAutoTooltip(el);
    }
    return el;
  };
  const main = signups.filter((s) => s.status === 'signed');
  const list = document.createElement('div');
  list.className = 'signup-event-list';
  main.forEach((s) => list.appendChild(entry(s)));
  if (!main.length) {
    const empty = document.createElement('p');
    empty.className = 'signup-empty';
    empty.textContent = 'Ще ніхто не записався.';
    list.appendChild(empty);
  }
  root.appendChild(list);
  SIGNUP_EXTRA_GROUPS.forEach(({ status, label }) => {
    const group = signups.filter((s) => s.status === status);
    if (!group.length) return;
    const row = document.createElement('div');
    row.className = 'signup-extra';
    const l = document.createElement('span');
    l.className = 'signup-extra-label';
    l.textContent = `${label} (${group.length}):`;
    row.appendChild(l);
    group.forEach((s) => row.appendChild(entry(s)));
    root.appendChild(row);
  });
}

// Подія: запис без персонажа - лише статус.
function openEventSignupModal({ raid, mine, onSaved }) {
  const { dialog, body, close } = buildSignupDialog(mine ? 'Змінити запис' : 'Записатись на подію');
  const raidLine = document.createElement('p');
  raidLine.className = 'raid-modal-text';
  const start = raidStartIso(raid);
  const [, m, d] = kyivDateKey(start).split('-');
  raidLine.textContent = `${raid.title} · ${d}.${m} о ${kyivTimeKey(start)}`;
  body.appendChild(raidLine);

  const form = document.createElement('form');
  form.className = 'signup-form';
  const statusF = selectField('Статус', 'signupStatus');
  EVENT_SIGNUP_STATUSES.forEach((key) => statusF.select.add(new Option(SIGNUP_STATUS_LABELS[key], key)));
  statusF.select.value = mine && EVENT_SIGNUP_STATUSES.includes(mine.status) ? mine.status : 'signed';
  const actionsRow = document.createElement('div');
  actionsRow.className = 'raid-modal-actions';
  const save = document.createElement('button');
  save.type = 'submit';
  save.className = 'compare-btn';
  save.textContent = mine ? 'Зберегти' : 'Записатись';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'link-button-std';
  cancel.textContent = 'Скасувати';
  cancel.addEventListener('click', close);
  actionsRow.append(save, cancel);
  form.append(statusF.wrap, actionsRow);
  body.appendChild(form);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    save.disabled = true;
    setModalBusy(dialog, true);
    try {
      const result = await apiCall('PUT', `/raids/${raid.id}/signups/me`, { token: getSessionToken(), body: { status: statusF.select.value } });
      setModalBusy(dialog, false);
      close();
      onSaved(result);
    } catch (err) {
      setModalBusy(dialog, false);
      save.disabled = false;
      showMessageModal(err.message);
    }
  });
  openModal(dialog);
}

// --- Вікна ---

function buildSignupDialog(titleText) {
  const dialog = document.createElement('dialog');
  dialog.className = 'raid-modal signup-modal';
  dialog.innerHTML = `
    <div class="raid-modal-backdrop"></div>
    <div class="raid-modal-box">
      <button type="button" class="raid-modal-close" aria-label="Закрити">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"/></svg>
      </button>
      <h3 class="raid-modal-title"></h3>
      <div class="signup-modal-body"></div>
    </div>`;
  dialog.querySelector('.raid-modal-title').textContent = titleText;
  document.body.appendChild(dialog);
  const close = () => { closeModal(dialog); dialog.remove(); };
  dialog.querySelector('.raid-modal-close').addEventListener('click', close);
  dialog.querySelector('.raid-modal-backdrop').addEventListener('click', () => {
    if (dialog.getAttribute('aria-busy') !== 'true') close();
  });
  onModalCancel(dialog, close);
  return { dialog, body: dialog.querySelector('.signup-modal-body'), close };
}

function selectField(labelText, id) {
  const wrap = document.createElement('div');
  wrap.className = 'signup-field';
  const label = document.createElement('label');
  label.htmlFor = id;
  label.textContent = labelText;
  const select = document.createElement('select');
  select.id = id;
  wrap.append(label, select);
  return { wrap, select };
}

let signupGuildClassMap = null;
// Клас/спек персонажа з data/guild-data.json (або клас із профілю) - щоб
// підставити в форму.
async function guessCharacterClassSpec(name) {
  if (!signupGuildClassMap) {
    signupGuildClassMap = new Map();
    const manualPromise = fetchManualCharacterClasses();
    try {
      const res = await fetchSiteData('/data/guild-data.json');
      const data = await res.json();
      // score - найкращі очки персонажа серед його спеків (порядок у підказці).
      (data.rows || []).forEach((row) => {
        const known = signupGuildClassMap.get(row.name);
        if (!known) signupGuildClassMap.set(row.name, { cls: row.class, spec: row.spec, score: Number(row.overallScore) || 0 });
        else known.score = Math.max(known.score, Number(row.overallScore) || 0);
      });
    } catch (err) {
      console.error(err);
    }
    // Клас, обраний у профілі, - лише для персонажів, яких немає в логах;
    // спек невідомий, очок нема (у підказці - після персонажів з логів).
    Object.entries(await manualPromise).forEach(([name, cls]) => {
      if (!signupGuildClassMap.has(name)) signupGuildClassMap.set(name, { cls, spec: null, score: -1 });
    });
  }
  return signupGuildClassMap.get(name) || null;
}

// opts: { raid, signups?, myDiscordId?, onSaved(newSignups) }
async function openSignupModal(opts) {
  const { raid, onSaved } = opts;
  let signups = opts.signups;
  const [characters, list] = await Promise.all([
    apiCall('GET', '/auth/me/characters', { token: getSessionToken() }).catch(() => []),
    signups ? Promise.resolve(signups) : apiCall('GET', `/raids/${raid.id}/signups`, { token: getSessionToken() })
  ]);
  signups = list;
  const myDiscordId = opts.myDiscordId ?? (typeof currentUser !== 'undefined' && currentUser ? currentUser.discordId : null);
  const mine = myDiscordId ? signups.find((s) => s.discord_id === myDiscordId) : null;
  if (isEventRaid(raid)) {
    openEventSignupModal({ raid, mine, onSaved });
    return;
  }

  const { dialog, body, close } = buildSignupDialog(mine ? 'Змінити запис' : 'Записатись на рейд');
  const raidLine = document.createElement('p');
  raidLine.className = 'raid-modal-text';
  const start = raidStartIso(raid);
  const [, m, d] = kyivDateKey(start).split('-');
  raidLine.textContent = `${raid.title} · ${d}.${m} о ${kyivTimeKey(start)}`;
  body.appendChild(raidLine);

  if (!characters.length) {
    const p = document.createElement('p');
    p.className = 'raid-modal-text';
    p.innerHTML = 'У твоєму профілі ще немає персонажів. <a href="/account/">Додай персонажа</a>, щоб записатись.';
    body.appendChild(p);
    openModal(dialog);
    return;
  }

  const form = document.createElement('form');
  form.className = 'signup-form';
  const charF = selectField('Персонаж', 'signupCharacter');
  const classF = selectField('Клас', 'signupClass');
  const specF = selectField('Спек', 'signupSpec');
  const statusF = selectField('Статус', 'signupStatus');
  // Кольори класів - як у списку "Мій персонаж" на сторінці рейду: відомий
  // клас - його колір, невідомий - приглушений.
  await guessCharacterClassSpec('');
  const charColor = (name) => signupClassColor(signupGuildClassMap.get(name)?.cls) || 'var(--color-text-faint)';
  characters.forEach((c) => {
    const opt = new Option(c.characterName, c.characterName);
    opt.style.color = charColor(c.characterName);
    charF.select.add(opt);
  });
  Object.keys(SIGNUP_CLASSES).forEach((cls) => {
    const opt = new Option(signupClassLabel(cls), cls);
    opt.style.color = signupClassColor(cls);
    classF.select.add(opt);
  });
  // Поле персонажа - кольору обраного класу (для персонажа поза даними
  // гільдії клас обирає сам гравець).
  const paintSelects = () => {
    const color = signupClassColor(classF.select.value);
    charF.select.style.color = color;
    classF.select.style.color = color;
  };
  Object.entries(SIGNUP_STATUS_LABELS).forEach(([key, label]) => statusF.select.add(new Option(label, key)));

  const fillSpecs = (preferred) => {
    specF.select.innerHTML = '';
    Object.keys(SIGNUP_CLASSES[classF.select.value].specs).forEach((spec) => specF.select.add(new Option(signupSpecLabel(spec), spec)));
    if (preferred && SIGNUP_CLASSES[classF.select.value].specs[preferred]) specF.select.value = preferred;
  };
  // Клас відомого (з даних гільдії) персонажа фіксований - змінюється лише
  // спек. Вибір класу лишається тільки для персонажа поза даними гільдії.
  const applyGuess = async () => {
    const guess = await guessCharacterClassSpec(charF.select.value);
    const known = Boolean(guess && SIGNUP_CLASSES[guess.cls]);
    classF.select.disabled = known;
    if (known) {
      classF.select.value = guess.cls;
      // Ферал у даних гільдії один - за замовчуванням ведмідь не вгадуємо, кіт.
      // ДК у даних гільдії без ролі: Blood - танк, Frost/Unholy - ДД.
      const dkSpec = { Blood: 'Blood (Tank)', Frost: 'Frost (DPS)', Unholy: 'Unholy (DPS)' };
      fillSpecs(guess.spec === 'Feral Combat' ? 'Feral Combat (Cat)'
        : guess.cls === 'Death Knight' ? dkSpec[guess.spec] : guess.spec);
    } else {
      fillSpecs();
    }
  };

  if (mine) {
    // Запис з Discord: персонаж ще не обраний - лишаємо першого зі списку;
    // клас/спек - з Discord, якщо вони є ("Відсутній" їх не має).
    if (mine.character_name) charF.select.value = mine.character_name;
    const known = await guessCharacterClassSpec(charF.select.value);
    const knownCls = known && SIGNUP_CLASSES[known.cls] ? known.cls : null;
    // Клас із запису - лише якщо він збігається з класом персонажа (або клас
    // персонажа невідомий); інакше - клас і спек персонажа.
    if (mine.class && SIGNUP_CLASSES[mine.class] && (!knownCls || knownCls === mine.class)) {
      classF.select.value = mine.class;
      classF.select.disabled = Boolean(knownCls);
      fillSpecs(mine.spec);
    } else {
      await applyGuess();
    }
    statusF.select.value = mine.status;
  } else {
    statusF.select.value = 'signed';
    await applyGuess();
  }
  paintSelects();
  charF.select.addEventListener('change', async () => { await applyGuess(); paintSelects(); });
  classF.select.addEventListener('change', () => { fillSpecs(); paintSelects(); });

  const actionsRow = document.createElement('div');
  actionsRow.className = 'raid-modal-actions';
  const save = document.createElement('button');
  save.type = 'submit';
  save.className = 'compare-btn';
  save.textContent = mine ? 'Зберегти' : 'Записатись';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'link-button-std';
  cancel.textContent = 'Скасувати';
  cancel.addEventListener('click', close);
  actionsRow.append(save, cancel);
  form.append(charF.wrap, classF.wrap, specF.wrap, statusF.wrap, actionsRow);
  body.appendChild(form);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    save.disabled = true;
    setModalBusy(dialog, true);
    try {
      const result = await apiCall('PUT', `/raids/${raid.id}/signups/me`, {
        token: getSessionToken(),
        body: { characterName: charF.select.value, class: classF.select.value, spec: specF.select.value, status: statusF.select.value }
      });
      setModalBusy(dialog, false);
      close();
      onSaved(result);
    } catch (err) {
      setModalBusy(dialog, false);
      save.disabled = false;
      showMessageModal(err.message);
    }
  });

  openModal(dialog);
}

// Лідер/офіцер: змінити статус запису або видалити його.
function openOfficerSignupModal({ raid, signup, onSaved }) {
  const { dialog, body, close } = buildSignupDialog(signupDisplayName(signup));
  const info = document.createElement('p');
  info.className = 'raid-modal-text';
  const classSpec = signup.class ? `${signupClassLabel(signup.class)}, ${signupSpecLabel(signup.spec)} · ` : '';
  const who = signup.owner_display_name || (signup.character_name ? signup.discord_name : '');
  info.textContent = `${classSpec}№${signup.position} · ${SIGNUP_STATUS_LABELS[signup.status]}${who ? ` · ${who}` : ''}`;
  body.appendChild(info);

  const run = async (method, payload) => {
    setModalBusy(dialog, true);
    body.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try {
      const result = await apiCall(method, `/raids/${raid.id}/signups/${signup.id}`, { token: getSessionToken(), body: payload });
      setModalBusy(dialog, false);
      close();
      onSaved(result);
    } catch (err) {
      setModalBusy(dialog, false);
      body.querySelectorAll('button').forEach((b) => { b.disabled = false; });
      showMessageModal(err.message);
    }
  };

  const group = document.createElement('div');
  group.className = 'signup-status-buttons';
  Object.entries(SIGNUP_STATUS_LABELS).forEach(([status, label]) => {
    if (isEventRaid(raid) && !EVENT_SIGNUP_STATUSES.includes(status)) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'raid-toggle-btn';
    if (status === signup.status) btn.classList.add('raid-toggle-btn--active');
    btn.textContent = status === 'signed' ? 'В основу' : label;
    btn.disabled = status === signup.status;
    btn.addEventListener('click', () => run('PATCH', { status }));
    group.appendChild(btn);
  });
  body.appendChild(group);

  const actionsRow = document.createElement('div');
  actionsRow.className = 'raid-modal-actions';
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'link-button-std link-button-std--danger';
  del.textContent = 'Видалити запис';
  del.addEventListener('click', () => run('DELETE'));
  actionsRow.appendChild(del);
  body.appendChild(actionsRow);

  openModal(dialog);
}
