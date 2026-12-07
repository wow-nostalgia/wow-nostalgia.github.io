// Картка "Лудоманія: розіграші в рейдах" на сторінці "Гільдійська аналітика".
// Дані - публічний GET /giveaways/stats воркера (worker/src/giveaways.js,
// computeGiveawayStats; кеш 5 хв). Нема розіграшів або збій мережі - картка
// лишається прихованою, решта аналітики від неї не залежить.
//
// Залежить від: auth-shared.js (AUTH_API_BASE), wow-class-colors.js
// (WOW_CLASS_COLORS), ui-shared.js (applyAutoTooltip).

(() => {
  const card = document.getElementById('giveawayStats');
  if (!card) return;

  // Відсоток виграшів на 1-2 раундах - шум: показуємо лише від цієї кількості.
  const MIN_ROUNDS_FOR_RATE = 5;
  const ICON_BASE = 'https://wow.zamimg.com/images/wow/icons/small';
  const GOLD_ICON = 'inv_misc_coin_01';
  const QUALITY_VARS = ['poor', 'common', 'uncommon', 'rare', 'epic', 'legendary'];
  const numberFormat = new Intl.NumberFormat('uk-UA');

  const tbody = card.querySelector('.giveaway-stats-table tbody');
  let players = [];
  let sortCol = 'wins';
  let sortDir = 'desc';

  card.querySelector('.giveaway-stats-min').textContent = String(MIN_ROUNDS_FOR_RATE);

  const winRate = (p) => (p.rounds >= MIN_ROUNDS_FOR_RATE ? (p.wins / p.rounds) * 100 : null);
  const goldText = (gold) => `${numberFormat.format(gold)} з`;
  function roundsWord(n) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'раунд';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'раунди';
    return 'раундів';
  }

  function icon(iconName, label) {
    const img = document.createElement('img');
    img.src = `${ICON_BASE}/${iconName}.jpg`;
    img.alt = '';
    img.width = 18;
    img.height = 18;
    img.className = 'giveaway-stats-icon';
    img.loading = 'lazy';
    const wrap = document.createElement('span');
    wrap.className = 'giveaway-stats-prize';
    wrap.setAttribute('aria-label', label);
    // Таблиця з overflow-x: auto обрізає CSS-тултіп - JS-тултіп (ui-shared.js).
    applyAutoTooltip(wrap);
    wrap.appendChild(img);
    return wrap;
  }

  function prizeChip(prize) {
    const chip = icon(prize.icon, prize.name);
    if (prize.quantity > 1) {
      const qty = document.createElement('span');
      qty.className = 'giveaway-stats-qty';
      qty.textContent = `×${prize.quantity}`;
      chip.appendChild(qty);
    }
    return chip;
  }

  function renderTotals(totals) {
    const box = card.querySelector('.giveaway-stats-totals');
    box.innerHTML = '';
    [
      ['Розіграшів', numberFormat.format(totals.giveaways)],
      ['Призів розіграно', numberFormat.format(totals.prizesWon)],
      ['Золота роздано', goldText(totals.goldGiven)],
      ['Переможців', numberFormat.format(totals.winners)]
    ].forEach(([label, value]) => {
      const tile = document.createElement('div');
      tile.className = 'giveaway-stats-tile';
      const v = document.createElement('span');
      v.className = 'giveaway-stats-tile-value';
      v.textContent = value;
      const l = document.createElement('span');
      l.className = 'giveaway-stats-tile-label';
      l.textContent = label;
      tile.append(v, l);
      box.appendChild(tile);
    });
  }

  function sortValue(p, col) {
    if (col === 'winRate') return winRate(p);
    return p[col];
  }

  function renderTable() {
    const sorted = [...players].sort((a, b) => {
      const av = sortValue(a, sortCol);
      const bv = sortValue(b, sortCol);
      // Порожні (немає % чи ролів) - завжди внизу.
      if (av == null && bv == null) return b.wins - a.wins;
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = av - bv;
      return (sortDir === 'asc' ? cmp : -cmp) || b.wins - a.wins || a.name.localeCompare(b.name, 'uk');
    });
    tbody.innerHTML = '';
    sorted.forEach((p, index) => {
      const tr = document.createElement('tr');
      const cell = (content, numeric = false) => {
        const td = document.createElement('td');
        if (numeric) td.className = 'ranking-table-numeric';
        if (content instanceof Node) td.appendChild(content); else td.textContent = content;
        tr.appendChild(td);
        return td;
      };
      cell(String(index + 1), true);
      const name = cell(p.name);
      name.className = 'giveaway-stats-name';
      const color = WOW_CLASS_COLORS[p.className];
      if (color) name.style.color = color;
      cell(String(p.wins), true);
      cell(p.gold ? goldText(p.gold) : '—', true);
      const prizes = document.createElement('div');
      prizes.className = 'giveaway-stats-prizes-cell';
      p.prizes.forEach((prize) => prizes.appendChild(prizeChip(prize)));
      if (!p.prizes.length && !p.gold) prizes.textContent = '—';
      cell(prizes);
      cell(String(p.rounds), true);
      const rate = winRate(p);
      cell(rate == null ? '—' : `${Math.round(rate)}%`, true);
      cell(p.avgRoll == null ? '—' : String(p.avgRoll), true);
      tbody.appendChild(tr);
    });
    card.querySelectorAll('th[data-sort]').forEach((th) => {
      const active = th.dataset.sort === sortCol;
      th.classList.toggle('active', active);
      th.querySelector('.sort-indicator').textContent = active ? (sortDir === 'asc' ? '▲' : '▼') : '⬍';
    });
  }

  function renderPrizes(prizes) {
    const list = card.querySelector('.giveaway-stats-prizes');
    list.innerHTML = '';
    prizes.forEach((prize) => {
      const li = document.createElement('li');
      li.className = 'giveaway-stats-prize-row';
      const isGold = prize.type === 'gold';
      li.appendChild(icon(isGold ? GOLD_ICON : prize.icon, isGold ? 'Золото' : prize.name));
      const name = document.createElement('span');
      name.className = 'giveaway-stats-prize-name';
      name.textContent = isGold ? 'Золото' : prize.name;
      name.style.color = isGold ? 'var(--wow-money-gold)' : `var(--wow-quality-${QUALITY_VARS[prize.quality] || 'common'})`;
      const meta = document.createElement('span');
      meta.className = 'giveaway-stats-prize-meta';
      meta.textContent = isGold
        ? `${prize.times} ${roundsWord(prize.times)} · ${goldText(prize.gold)}`
        : `${prize.times} ${roundsWord(prize.times)} · ${numberFormat.format(prize.quantity)} шт.`;
      li.append(name, meta);
      list.appendChild(li);
    });
  }

  card.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const col = th.dataset.sort;
      if (sortCol === col) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
      else { sortCol = col; sortDir = 'desc'; }
      renderTable();
    });
  });

  fetch(`${AUTH_API_BASE}/giveaways/stats`)
    .then((res) => (res.ok ? res.json() : null))
    .then((stats) => {
      if (!stats || !stats.players.length) return;
      players = stats.players;
      renderTotals(stats.totals);
      renderTable();
      renderPrizes(stats.prizes);
      card.hidden = false;
    })
    .catch((err) => console.error(err));
})();
