// ==================== ДАННЫЕ ====================
const CURRENCY_LIST = [
  { code: 'USD', name: 'Доллар США', type: 'fiat' },
  { code: 'EUR', name: 'Евро', type: 'fiat' },
  { code: 'GBP', name: 'Фунт стерлингов', type: 'fiat' },
  { code: 'JPY', name: 'Японская йена', type: 'fiat' },
  { code: 'CNY', name: 'Китайский юань', type: 'fiat' },
  { code: 'CHF', name: 'Швейцарский франк', type: 'fiat' },
  { code: 'CAD', name: 'Канадский доллар', type: 'fiat' },
  { code: 'AUD', name: 'Австралийский доллар', type: 'fiat' },
  { code: 'INR', name: 'Индийская рупия', type: 'fiat' },
  { code: 'BRL', name: 'Бразильский реал', type: 'fiat' },
  { code: 'RUB', name: 'Российский рубль', type: 'fiat' },
  { code: 'KRW', name: 'Южнокорейская вона', type: 'fiat' },
  { code: 'MXN', name: 'Мексиканское песо', type: 'fiat' },
  { code: 'SGD', name: 'Сингапурский доллар', type: 'fiat' },
  { code: 'HKD', name: 'Гонконгский доллар', type: 'fiat' },
  { code: 'NOK', name: 'Норвежская крона', type: 'fiat' },
  { code: 'SEK', name: 'Шведская крона', type: 'fiat' },
  { code: 'DKK', name: 'Датская крона', type: 'fiat' },
  { code: 'PLN', name: 'Польский злотый', type: 'fiat' },
  { code: 'TRY', name: 'Турецкая лира', type: 'fiat' },
  { code: 'ZAR', name: 'Южноафриканский рэнд', type: 'fiat' },
  { code: 'NZD', name: 'Новозеландский доллар', type: 'fiat' },
  { code: 'UAH', name: 'Украинская гривна', type: 'fiat' },
  { code: 'KZT', name: 'Казахстанский тенге', type: 'fiat' },
  { code: 'BYN', name: 'Белорусский рубль', type: 'fiat' },
  { code: 'KGS', name: 'Киргизский сом', type: 'fiat' },
  { code: 'BTC', name: 'Биткоин', type: 'crypto' },
  { code: 'ETH', name: 'Эфириум', type: 'crypto' },
  { code: 'USDT', name: 'Tether', type: 'crypto' },
  { code: 'BNB', name: 'BNB', type: 'crypto' },
  { code: 'SOL', name: 'Solana', type: 'crypto' },
  { code: 'XRP', name: 'XRP', type: 'crypto' },
  { code: 'ADA', name: 'Cardano', type: 'crypto' },
  { code: 'DOGE', name: 'Dogecoin', type: 'crypto' },
  { code: 'TON', name: 'Toncoin', type: 'crypto' },
  { code: 'TRX', name: 'TRON', type: 'crypto' },
  { code: 'LTC', name: 'Litecoin', type: 'crypto' },
  { code: 'DOT', name: 'Polkadot', type: 'crypto' },
  { code: 'ROBUX', name: 'Robux (покупка)', type: 'game', usdRate: 0.012475 },
  { code: 'ROBUX_DEVEX', name: 'Robux (DevEx)', type: 'game', usdRate: 0.0035 },
  { code: 'V_BUCKS', name: 'V-Bucks (Fortnite)', type: 'game', usdRate: 0.00799 },
  { code: 'MINECOINS', name: 'Minecoins (Minecraft)', type: 'game', usdRate: 0.00622 },
  { code: 'RL_CREDITS', name: 'Rocket League Credits', type: 'game', usdRate: 0.00998 },
  { code: 'APEX_COINS', name: 'Apex Coins', type: 'game', usdRate: 0.00999 },
  { code: 'VALORANT_POINTS', name: 'Valorant Points', type: 'game', usdRate: 0.0105 },
  { code: 'GENSHIN_CRYSTALS', name: 'Genshin Genesis Crystals', type: 'game', usdRate: 0.0165 },
];

const CURRENCY_API = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies';
const FRANKFURTER_API = 'https://api.frankfurter.app';

// ==================== ПРОВЕРКА ХРАНИЛИЩА ====================
const STORAGE_OK = (() => {
  try {
    const k = '__conv_test__';
    localStorage.setItem(k, '1');
    const ok = localStorage.getItem(k) === '1';
    localStorage.removeItem(k);
    return ok;
  } catch { return false; }
})();

if (!STORAGE_OK) {
  console.warn('⚠️ localStorage недоступен. Кеш не сохраняется (file:// или приватный режим).');
}

// ==================== КЕШ ====================
const CACHE_PREFIX = 'conv:';
const TTL = { rates: 3600000, chart: 900000, stock: 300000, ui: 2592000000 };

const Cache = {
  _key: k => CACHE_PREFIX + k,
  get(key) {
    if (!STORAGE_OK) return null;
    try {
      const raw = localStorage.getItem(this._key(key));
      if (!raw) return null;
      const entry = JSON.parse(raw);
      if (!entry || Date.now() > entry.expires) {
        localStorage.removeItem(this._key(key));
        return null;
      }
      return entry.value;
    } catch { return null; }
  },
  set(key, value, ttl) {
    if (!STORAGE_OK) return;
    try {
      localStorage.setItem(this._key(key), JSON.stringify({ value, expires: Date.now() + ttl, created: Date.now() }));
    } catch (e) {
      this.clearExpired();
      try { localStorage.setItem(this._key(key), JSON.stringify({ value, expires: Date.now() + ttl, created: Date.now() })); } catch {}
    }
  },
  remove(key) { if (STORAGE_OK) try { localStorage.removeItem(this._key(key)); } catch {} },
  getCreated(key) {
    if (!STORAGE_OK) return 0;
    try {
      const raw = localStorage.getItem(this._key(key));
      return raw ? JSON.parse(raw).created || 0 : 0;
    } catch { return 0; }
  },
  ageText(key) {
    const created = this.getCreated(key);
    if (!created) return '';
    const sec = Math.floor((Date.now() - created) / 1000);
    if (sec < 60) return 'только что';
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min} мин назад`;
    return `${Math.floor(min / 60)} ч назад`;
  },
  clearExpired() {
    if (!STORAGE_OK) return;
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(CACHE_PREFIX)) continue;
        try {
          const entry = JSON.parse(localStorage.getItem(k));
          if (!entry || Date.now() > entry.expires) localStorage.removeItem(k);
        } catch { localStorage.removeItem(k); }
      }
    } catch {}
  },
  clearAll() {
    if (!STORAGE_OK) return;
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && k.startsWith(CACHE_PREFIX)) localStorage.removeItem(k);
      }
    } catch {}
  },
  stats() {
    let count = 0, bytes = 0;
    if (!STORAGE_OK) return { count: 0, kb: '0.0', available: false };
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(CACHE_PREFIX)) continue;
        count++;
        bytes += (k.length + (localStorage.getItem(k) || '').length) * 2;
      }
    } catch {}
    return { count, kb: (bytes / 1024).toFixed(1), available: true };
  },
};

Cache.clearExpired();

// ==================== DOM ====================
const amountEl = document.getElementById('amount');
const fromSelect = document.getElementById('fromCurrency');
const toSelect = document.getElementById('toCurrency');
const swapBtn = document.getElementById('swapBtn');
const resultValue = document.getElementById('resultValue');
const resultRate = document.getElementById('resultRate');
const statusMsg = document.getElementById('statusMsg');
const chartCanvas = document.getElementById('rateChart');
const chartStatusEl = document.getElementById('chartStatus'); // Может быть null, если нет в HTML
const periodTabs = document.getElementById('periodTabs');

let currentChart = null;
let currentPeriod = 7;
let usdRatesCache = null;
let usdRatesTimestamp = 0;
let chartRequestId = 0;

// ==================== УТИЛИТЫ ====================
function debounce(fn, delay) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}

// ==================== UI-СОСТОЯНИЕ ====================
const UI_KEY = 'ui:state';

function saveUIState() {
  Cache.set(UI_KEY, {
    from: fromSelect.value, to: toSelect.value, amount: amountEl.value, period: currentPeriod,
  }, TTL.ui);
}

function loadUIState() {
  const s = Cache.get(UI_KEY);
  if (!s) return false;
  if (s.from && CURRENCY_LIST.some(c => c.code === s.from)) fromSelect.value = s.from;
  if (s.to && CURRENCY_LIST.some(c => c.code === s.to)) toSelect.value = s.to;
  if (s.amount !== undefined && s.amount !== '') amountEl.value = s.amount;
  if (s.period) {
    currentPeriod = s.period;
    periodTabs.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', parseInt(t.dataset.days) === s.period));
  }
  return true;
}

// ==================== ИНИЦИАЛИЗАЦИЯ ====================
function populateSelects() {
  const groups = { fiat: 'Фиатные валюты', crypto: 'Криптовалюты', game: 'Игровые валюты' };
  [fromSelect, toSelect].forEach(sel => {
    sel.innerHTML = '';
    for (const [type, label] of Object.entries(groups)) {
      const optgroup = document.createElement('optgroup');
      optgroup.label = label;
      CURRENCY_LIST.filter(c => c.type === type).forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.code;
        opt.textContent = `${c.code} — ${c.name}`;
        optgroup.appendChild(opt);
      });
      sel.appendChild(optgroup);
    }
  });
  fromSelect.value = 'USD';
  toSelect.value = 'EUR';
}
populateSelects();

// ==================== ФОРМАТИРОВАНИЕ ====================
function formatMoney(value, code) {
  const curr = CURRENCY_LIST.find(c => c.code === code);
  if (!curr) return value.toFixed(2);
  if (curr.type === 'fiat') {
    try {
      return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: code, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
    } catch { return `${value.toFixed(2)} ${code}`; }
  }
  const decimals = curr.type === 'crypto' ? 8 : 4;
  return `${value.toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: decimals })} ${code}`;
}

// ==================== КУРСЫ ====================
async function getUsdRates() {
  const now = Date.now();
  if (usdRatesCache && now - usdRatesTimestamp < TTL.rates) return { rates: usdRatesCache, age: now - usdRatesTimestamp, fromCache: true };
  
  const stored = Cache.get('rates:usd');
  if (stored) {
    usdRatesCache = stored;
    usdRatesTimestamp = Cache.getCreated('rates:usd') || now;
    return { rates: stored, age: now - usdRatesTimestamp, fromCache: true };
  }
  
  const res = await fetch(`${CURRENCY_API}/usd.json`);
  if (!res.ok) throw new Error(`Currency API: ${res.status}`);
  const data = await res.json();
  usdRatesCache = data.usd;
  usdRatesTimestamp = now;
  Cache.set('rates:usd', data.usd, TTL.rates);
  return { rates: data.usd, age: 0, fromCache: false };
}

function rateToUsd(curr, usdRates) {
  if (curr.code === 'USD') return 1;
  if (curr.type === 'game') return curr.usdRate;
  const r = usdRates[curr.code.toLowerCase()];
  if (r === undefined) throw new Error(`Нет курса для ${curr.code}`);
  return 1 / r;
}

// ==================== КОНВЕРТАЦИЯ ====================
async function convert() {
  const raw = parseFloat(amountEl.value);
  const amount = Number.isFinite(raw) && raw >= 0 ? raw : 0;
  const from = fromSelect.value, to = toSelect.value;
  const fromCurr = CURRENCY_LIST.find(c => c.code === from);
  const toCurr = CURRENCY_LIST.find(c => c.code === to);
  if (!fromCurr || !toCurr) return;

  statusMsg.textContent = 'Загрузка курсов…';
  statusMsg.className = 'status';

  try {
    const { rates, age, fromCache } = await getUsdRates();
    const fromUsd = rateToUsd(fromCurr, rates);
    const toUsd = rateToUsd(toCurr, rates);
    const rate = fromUsd / toUsd;
    
    resultValue.textContent = formatMoney(amount * rate, to);
    resultRate.textContent = `1 ${from} = ${formatMoney(rate, to)}`;

    if (fromCache) {
      const ageSec = Math.floor(age / 1000);
      const ageStr = ageSec < 60 ? 'только что' : ageSec < 3600 ? `${Math.floor(ageSec / 60)} мин назад` : `${Math.floor(ageSec / 3600)} ч назад`;
      statusMsg.innerHTML = `Из кэша · ${ageStr}`;
    } else {
      statusMsg.textContent = `Обновлено: ${new Date().toLocaleTimeString('ru-RU')}`;
    }
    updateChart(from, to, currentPeriod);
  } catch (err) {
    console.error(err);
    resultValue.textContent = '—'; resultRate.textContent = '';
    statusMsg.textContent = `Ошибка: ${err.message}`; statusMsg.className = 'status error';
  }
}

// ==================== ГРАФИК ====================
async function fetchFrankfurterChart(from, to, days) {
  const end = new Date(), start = new Date();
  start.setDate(end.getDate() - days);
  const fmt = d => d.toISOString().slice(0, 10);
  
  // ✅ ИСПРАВЛЕНО: правильный формат для Frankfurter (from/to вместо base/symbols)
  const url = `${FRANKFURTER_API}/${fmt(start)}..${fmt(end)}?from=${from}&to=${to}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Frankfurter недоступен');
  const data = await res.json();
  if (!data.rates) throw new Error('Нет данных');
  return Object.entries(data.rates).map(([date, r]) => ({ date, rate: r[to] })).filter(p => p.rate !== undefined).sort((a, b) => a.date.localeCompare(b.date));
}

async function fetchFawazahmedChart(from, to, days) {
  const dates = [];
  for (let i = days; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); dates.push(d.toISOString().slice(0, 10)); }
  const f = from.toLowerCase(), t = to.toLowerCase();
  if (f === t) return dates.map(date => ({ date, rate: 1 }));

  const results = await Promise.all(dates.map(async date => {
    try {
      const res = await fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies/${f}.json`);
      if (!res.ok) return null;
      const data = await res.json();
      const rate = data?.[f]?.[t];
      return rate !== undefined ? { date, rate } : null;
    } catch { return null; }
  }));
  return results.filter(p => p !== null);
}

function renderChart(from, to, points) {
  const labels = points.map(p => new Date(p.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }));
  const values = points.map(p => p.rate);
  const isUp = values[values.length - 1] >= values[0];
  const lineColor = isUp ? '#34d399' : '#f87171';

  if (currentChart) currentChart.destroy();
  const ctx = chartCanvas.getContext('2d');
  const rect = chartCanvas.getBoundingClientRect();
  const chartHeight = rect.height || 280;
  
  const gradient = ctx.createLinearGradient(0, 0, 0, chartHeight);
  gradient.addColorStop(0, isUp ? 'rgba(52, 211, 153, 0.25)' : 'rgba(248, 113, 113, 0.25)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

  currentChart = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets: [{ label: `${from} → ${to}`, data: values, borderColor: lineColor, backgroundColor: gradient, borderWidth: 2, pointRadius: 2, pointHoverRadius: 5, fill: true, tension: 0.3 }] },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `1 ${from} = ${c.parsed.y.toLocaleString('ru-RU', { maximumFractionDigits: 8 })} ${to}` } } },
      scales: { x: { ticks: { color: '#94a3b8', maxTicksLimit: 10, font: { size: 11 } }, grid: { display: false } }, y: { ticks: { color: '#94a3b8', font: { size: 11 } }, grid: { color: 'rgba(148,163,184,0.1)' } } }
    }
  });
}

function destroyChart() { if (currentChart) { currentChart.destroy(); currentChart = null; } }

async function updateChart(from, to, days) {
  const fromCurr = CURRENCY_LIST.find(c => c.code === from);
  const toCurr = CURRENCY_LIST.find(c => c.code === to);
  const myId = ++chartRequestId;

  if (!fromCurr || !toCurr) { destroyChart(); return; }
  if (fromCurr.type === 'game' || toCurr.type === 'game') { destroyChart(); return; }

  const cacheKey = `chart:${from}:${to}:${days}`;
  const cached = Cache.get(cacheKey);
  if (cached && cached.length) {
    if (myId !== chartRequestId) return;
    renderChart(from, to, cached);
    return;
  }

  let points = [];
  try {
    if (fromCurr.type === 'fiat' && toCurr.type === 'fiat') {
      try { points = await fetchFrankfurterChart(from, to, days); if (!points.length) throw new Error('empty'); } 
      catch { points = await fetchFawazahmedChart(from, to, days); }
    } else {
      points = await fetchFawazahmedChart(from, to, days);
    }
  } catch (err) { console.warn('График:', err); points = []; }

  if (myId !== chartRequestId) return;
  if (!points.length) { destroyChart(); return; }

  Cache.set(cacheKey, points, TTL.chart);
  renderChart(from, to, points);
}

// ==================== АКЦИИ ====================
async function fetchWithProxy(url) {
  const proxies = [
    `https://corsproxy.io/?${encodeURIComponent(url)}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
    `https://thingproxy.freeboard.io/fetch/${url}`,
  ];
  let lastErr;
  for (const proxyUrl of proxies) {
    try {
      const res = await fetch(proxyUrl);
      if (!res.ok) { lastErr = new Error(`HTTP ${res.status}`); continue; }
      const text = await res.text();
      try { return JSON.parse(text); } catch { lastErr = new Error('Не JSON'); }
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('Прокси недоступны');
}

const fetchStockBtn = document.getElementById('fetchStockBtn');
const stockSymbolEl = document.getElementById('stockSymbol');
const stockInfoEl = document.getElementById('stockInfo');
const stockStatusEl = document.getElementById('stockStatus');

function renderStock(d) {
  document.getElementById('stockPrice').textContent = `${d.price.toFixed(2)} ${d.currency}`;
  const changeEl = document.getElementById('stockChange');
  changeEl.textContent = `${d.changePercent >= 0 ? '+' : ''}${d.changePercent.toFixed(2)}%`;
  changeEl.style.color = d.changePercent >= 0 ? '#34d399' : '#f87171';
  document.getElementById('stockHigh').textContent = d.high != null ? d.high.toFixed(2) : '—';
  document.getElementById('stockLow').textContent = d.low != null ? d.low.toFixed(2) : '—';
  document.getElementById('stockOpen').textContent = d.open != null ? d.open.toFixed(2) : '—';
  stockInfoEl.style.display = 'flex';
}

fetchStockBtn.addEventListener('click', async () => {
  const symbol = stockSymbolEl.value.trim().toUpperCase();
  if (!symbol) { stockStatusEl.textContent = 'Введите тикер'; return; }
  const cacheKey = `stock:${symbol}`;
  const cached = Cache.get(cacheKey);
  
  if (cached) {
    renderStock(cached);
    stockStatusEl.textContent = `Из кэша · ${Cache.ageText(cacheKey)}`;
    return;
  }

  stockStatusEl.textContent = 'Загрузка котировок…';
  stockStatusEl.className = 'status';

  try {
    const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`;
    const json = await fetchWithProxy(yahooUrl);
    const meta = json?.chart?.result?.[0]?.meta;
    if (!meta || meta.regularMarketPrice === undefined) throw new Error('Символ не найден');

    const price = meta.regularMarketPrice;
    const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? price;
    const data = {
      price, currency: meta.currency || 'USD',
      changePercent: prevClose ? ((price - prevClose) / prevClose) * 100 : 0,
      high: meta.regularMarketDayHigh ?? null, low: meta.regularMarketDayLow ?? null, open: meta.regularMarketOpen ?? null,
    };

    Cache.set(cacheKey, data, TTL.stock);
    renderStock(data);
    stockStatusEl.textContent = `Yahoo Finance · ${new Date().toLocaleTimeString('ru-RU')}`;
    stockStatusEl.className = 'status';
  } catch (err) {
    console.error(err);
    stockStatusEl.textContent = `Ошибка: ${err.message}. Попробуйте позже.`;
    stockStatusEl.className = 'status error';
    stockInfoEl.style.display = 'none';
  }
});

// ==================== СОБЫТИЯ ====================
swapBtn.addEventListener('click', () => {
  const tmp = fromSelect.value; fromSelect.value = toSelect.value; toSelect.value = tmp;
  saveUIState(); convert();
});

const debouncedConvert = debounce(() => { convert(); saveUIState(); }, 350);
amountEl.addEventListener('input', debouncedConvert);
[fromSelect, toSelect].forEach(el => el.addEventListener('change', () => { saveUIState(); convert(); }));

periodTabs.addEventListener('click', e => {
  const btn = e.target.closest('.tab');
  if (!btn) return;
  periodTabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  currentPeriod = parseInt(btn.dataset.days);
  saveUIState();
  updateChart(fromSelect.value, toSelect.value, currentPeriod);
});

// ==================== СТАРТ ====================
loadUIState();
convert();