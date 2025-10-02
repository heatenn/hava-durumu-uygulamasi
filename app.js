'use strict';

(function () {
  const API_BASE = 'https://api.openweathermap.org/data/2.5';
  const STATUS = document.getElementById('status');
  const CURRENT_SECTION = document.getElementById('current');
  const CURRENT_CARD = document.getElementById('current-card');
  const FORECAST_SECTION = document.getElementById('forecast');
  const FORECAST_GRID = document.getElementById('forecast-grid');
  const FORM = document.getElementById('search-form');
  const INPUT = document.getElementById('city-input');

  function setStatus(message, variant) {
    STATUS.textContent = message || '';
    STATUS.className = 'status' + (variant ? ' ' + variant : '');
  }

  function getApiKey() {
    // Beklenen global değişken: window.CONFIG.API_KEY (config.js)
    return (window.CONFIG && window.CONFIG.API_KEY) || '';
  }

  function buildIconUrl(icon) {
    return `https://openweathermap.org/img/wn/${icon}@2x.png`;
  }

  function formatTemp(value) {
    return `${Math.round(value)}°C`;
  }

  function formatWind(value) {
    return `${Math.round(value)} m/sn`;
  }

  function dayNameFromTs(ts) {
    return new Date(ts * 1000).toLocaleDateString('tr-TR', { weekday: 'long' });
  }

  async function fetchJson(url) {
    const res = await fetch(url);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`HTTP ${res.status}: ${text}`);
    }
    return res.json();
  }

  async function getWeather(city) {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error('API anahtarı bulunamadı. README içindeki config adımlarını uygulayın.');

    const params = new URLSearchParams({ q: city, appid: apiKey, units: 'metric', lang: 'tr' });
    const [current, forecast] = await Promise.all([
      fetchJson(`${API_BASE}/weather?${params.toString()}`),
      fetchJson(`${API_BASE}/forecast?${params.toString()}`)
    ]);
    return { current, forecast };
  }

  function renderCurrent(data) {
    const name = `${data.name}, ${data.sys?.country ?? ''}`.replace(/, \s*$/,'');
    const icon = buildIconUrl(data.weather?.[0]?.icon || '01d');
    const desc = data.weather?.[0]?.description || '';
    const temp = formatTemp(data.main?.temp);
    const feels = formatTemp(data.main?.feels_like);
    const humidity = `${data.main?.humidity ?? '-'}%`;
    const wind = formatWind(data.wind?.speed ?? 0);

    CURRENT_CARD.innerHTML = `
      <div class="current-main">
        <img src="${icon}" alt="${desc}" width="72" height="72" />
        <div>
          <div class="temp">${temp}</div>
          <div>${name}</div>
          <div class="muted">${desc}</div>
        </div>
      </div>
      <div class="current-extra"></div>
      <div class="meta">
        <div class="pill">Hissedilen: <strong class="deg">${feels}</strong></div>
        <div class="pill">Nem: <strong>${humidity}</strong></div>
        <div class="pill">Rüzgar: <strong>${wind}</strong></div>
        <div class="pill">Basınç: <strong>${data.main?.pressure ?? '-'} hPa</strong></div>
      </div>
    `;

    CURRENT_SECTION.hidden = false;
  }

  function groupForecastByDay(list) {
    const byDay = new Map();
    list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const key = date.toISOString().slice(0,10); // YYYY-MM-DD
      if (!byDay.has(key)) byDay.set(key, []);
      byDay.get(key).push(item);
    });
    return Array.from(byDay.entries())
      .sort(([a],[b]) => a.localeCompare(b))
      .slice(0, 5)
      .map(([key, items]) => {
        // Öğlen 12:00'e en yakın veriyi seç; yoksa ortanca
        const targetHour = 12;
        let best = items[0];
        let minDiff = Infinity;
        items.forEach(it => {
          const h = new Date(it.dt * 1000).getHours();
          const d = Math.abs(h - targetHour);
          if (d < minDiff) { minDiff = d; best = it; }
        });
        const temps = items.map(it => it.main.temp);
        const min = Math.min(...temps);
        const max = Math.max(...temps);
        return { key, best, min, max };
      });
  }

  function renderForecast(data) {
    const days = groupForecastByDay(data.list || []);
    FORECAST_GRID.innerHTML = days.map(d => {
      const icon = buildIconUrl(d.best.weather?.[0]?.icon || '01d');
      const desc = d.best.weather?.[0]?.description || '';
      const dayName = new Date(d.best.dt * 1000).toLocaleDateString('tr-TR', { weekday: 'long' });
      return `
        <div class="card forecast-card">
          <div class="day">${dayName}</div>
          <img src="${icon}" alt="${desc}" width="64" height="64" />
          <div>${desc}</div>
          <div>
            <strong class="deg">${formatTemp(d.max)}</strong>
            /
            <span class="deg">${formatTemp(d.min)}</span>
          </div>
        </div>
      `;
    }).join('');

    FORECAST_SECTION.hidden = false;
  }

  async function onSubmit(e) {
    e.preventDefault();
    const city = (INPUT.value || '').trim();
    if (!city) return;

    CURRENT_SECTION.hidden = true;
    FORECAST_SECTION.hidden = true;
    setStatus('Yükleniyor...', '');

    try {
      const { current, forecast } = await getWeather(city);
      renderCurrent(current);
      renderForecast(forecast);
      setStatus('Veriler yüklendi.', 'success');
    } catch (err) {
      console.error(err);
      setStatus('Bir hata oluştu: ' + (err.message || err), 'error');
    }
  }

  FORM.addEventListener('submit', onSubmit);

  // Demo: İlk yüklemede İstanbul'u getir (config hazırsa)
  window.addEventListener('DOMContentLoaded', () => {
    if (getApiKey()) {
      INPUT.value = 'İstanbul';
      FORM.requestSubmit();
    }
  });
})();


