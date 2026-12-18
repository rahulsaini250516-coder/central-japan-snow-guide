
/* Phase 55.1 — homepage weather snapshot powered by the shared Phase 19 forecast data. */
(() => {
  "use strict";
  const root = document.getElementById("home-mountain-weather");
  if (!root || !root.classList.contains("page-current")) return;
  const $ = (selector) => root.querySelector(selector);
  const STORAGE_KEY = "yukiterra-home-weather-resort-v1";
  let snapshot = null;
  let selectedId = null;

  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const isNumber = (value) => typeof value === "number" && Number.isFinite(value);
  const value = (object,key) => object && isNumber(object[key]) ? object[key] : null;
  const fmt = (number,digits=1) => isNumber(number) ? number.toFixed(digits) : "—";

  function condition(code) {
    if (code === 0) return ["Clear sky","☀"];
    if (code === 1) return ["Mainly clear","🌤"];
    if (code === 2) return ["Partly cloudy","🌥"];
    if (code === 3) return ["Overcast","☁"];
    if ([45,48].includes(code)) return ["Fog","🌫"];
    if ([51,53,55,56,57].includes(code)) return ["Drizzle","🌧"];
    if ([61,63,65,66,67,80,81,82].includes(code)) return ["Rain","🌧"];
    if ([71,73,75,77,85,86].includes(code)) return ["Snowfall","❄"];
    if ([95,96,99].includes(code)) return ["Thunderstorm","⛈"];
    return ["Conditions unavailable","◌"];
  }
  function direction(degrees) {
    if (!isNumber(degrees)) return "—";
    return ["N","NE","E","SE","S","SW","W","NW"][Math.round(degrees/45)%8];
  }
  function parseJstTime(value) {
    if (!value) return new Date(NaN);
    const text = String(value);
    return new Date(/[zZ]$|[+-]\\d{2}:?\\d{2}$/.test(text) ? text : text + "+09:00");
  }
  function formatTime(date) {
    if (!date) return "Update time unavailable";
    const d = parseJstTime(date);
    if (!Number.isFinite(d.getTime())) return "Update time unavailable";
    return d.toLocaleString("en-GB",{timeZone:"Asia/Tokyo",day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}) + " JST";
  }
  function rows() {
    if (!snapshot || !Array.isArray(snapshot.resorts)) return [];
    return snapshot.resorts.map((resort) => ({resort,forecast:snapshot.forecasts?.[resort.id] || null}));
  }
  function populate() {
    const select = $("#h551Resort");
    if (!select || !snapshot) return;
    const options = rows();
    select.innerHTML = options.map(({resort}) => '<option value="' + esc(resort.id) + '">' + esc(resort.name) + ' — ' + esc(resort.prefecture) + '</option>').join("");
    const saved = (() => { try { return localStorage.getItem(STORAGE_KEY); } catch (_) { return null; } })();
    const preferred = options.find((x) => x.resort.id === saved) ||
      options.find((x) => x.resort.prefecture === "Toyama") || options[0];
    if (!options.some((x) => x.resort.id === selectedId)) selectedId = preferred?.resort.id || null;
    select.value = selectedId || "";
  }
  function renderHourly(forecast) {
    const list = Array.isArray(forecast?.hourly24) ? forecast.hourly24 : [];
    const selected = list.filter((_,index) => index % 2 === 0).slice(0,12);
    const grid = $("#h551Hourly");
    if (!selected.length) {
      grid.innerHTML = '<div class="h551-empty">Hourly snowfall data is not available for this resort yet.</div>';
      return;
    }
    const maxSnow = Math.max(0.2,...selected.map((h) => isNumber(h.snowfall) ? h.snowfall : 0));
    grid.innerHTML = selected.map((hour) => {
      const d = parseJstTime(hour.time);
      const time = Number.isFinite(d.getTime()) ? d.toLocaleTimeString("en-GB",{timeZone:"Asia/Tokyo",hour:"2-digit",minute:"2-digit"}) : "--:--";
      const [label,icon] = condition(hour.weatherCode);
      const snow = isNumber(hour.snowfall) ? hour.snowfall : null;
      const height = snow === null ? 0 : Math.max(snow > 0 ? 3 : 0,Math.round(snow/maxSnow*100));
      return '<div class="h551-hour" title="' + esc(label) + '">' +
        '<span class="h551-hour-time">' + esc(time) + '</span>' +
        '<span class="h551-hour-icon" aria-hidden="true">' + icon + '</span>' +
        '<b class="h551-hour-temp">' + (isNumber(hour.temperature) ? fmt(hour.temperature,0) + "°" : "—") + '</b>' +
        '<span class="h551-hour-bar"><i style="height:' + height + '%"></i></span>' +
        '<span class="h551-hour-snow">' + (snow === null ? "—" : fmt(snow) + " cm") + '</span>' +
        '<span class="h551-hour-wind">Wind ' + (isNumber(hour.windSpeed) ? Math.round(hour.windSpeed) : "—") + '</span>' +
      '</div>';
    }).join("");
  }
  function render() {
    if (!snapshot) return;
    const entry = rows().find((x) => x.resort.id === selectedId);
    if (!entry) return;
    const r = entry.resort, f = entry.forecast;
    $("#h551Selected").textContent = r.name + " · " + r.prefecture;
    if (!f) {
      $("#h551Status").textContent = "Forecast data is not available for " + r.name + " at the moment. Try refreshing the regional forecast.";
      $("#h551WeatherIcon").textContent = "◌";
      $("#h551WeatherLabel").textContent = "Forecast unavailable";
      $("#h551Temperature").textContent = "—";
      ["#h551Feels","#h551Wind","#h551Gust","#h551Humidity","#h551Depth","#h551Precip"].forEach((selector) => $(selector).textContent = "—");
      ["#h551Snow24","#h551Snow48","#h551Snow72"].forEach((selector) => $(selector).textContent = "—");
      $("#h551Hourly").innerHTML = '<div class="h551-empty">No hourly model data is available for this location.</div>';
      $("#h551Elevation").textContent = "Forecast point elevation unavailable";
      return;
    }
    const [description,icon] = condition(f.weatherCodeNow);
    $("#h551Selected").textContent = r.name + " · Model update " + formatTime(f.updated) + " · Forecast point elevation " + (isNumber(f.elevation) ? Math.round(f.elevation) + " m" : "—");
    $("#h551WeatherIcon").textContent = icon;
    $("#h551WeatherLabel").textContent = description;
    $("#h551Temperature").textContent = fmt(f.tempNow,1) + "°C";
    $("#h551Feels").textContent = f.apparentNow === null ? "—" : fmt(f.apparentNow,1) + "°C";
    $("#h551Wind").textContent = f.windNow === null ? "—" : fmt(f.windNow,1) + " km/h · " + direction(f.windDirectionNow);
    $("#h551Gust").textContent = f.gustNow === null ? "—" : fmt(f.gustNow,0) + " km/h";
    $("#h551Humidity").textContent = f.humidityNow === null ? "—" : fmt(f.humidityNow,0) + "%";
    $("#h551Depth").textContent = f.currentSnowDepthCm === null ? "—" : fmt(f.currentSnowDepthCm,0) + " cm";
    $("#h551Precip").textContent = f.precipitationNow === null ? "—" : fmt(f.precipitationNow,1) + " mm";
    $("#h551Snow24").textContent = isNumber(f.next24) ? fmt(f.next24) + " cm" : "—";
    $("#h551Snow48").textContent = isNumber(f.next48) ? fmt(f.next48) + " cm" : "—";
    $("#h551Snow72").textContent = isNumber(f.next72) ? fmt(f.next72) + " cm" : "—";
    $("#h551HourlyStatus").textContent = "Next 24 hours · selected forecast point · every two hours";
    $("#h551Status").textContent = "Current model conditions · " + r.name + " · forecast update " + formatTime(f.updated);
    $("#h551Elevation").textContent = "Forecast point elevation " + (isNumber(f.elevation) ? Math.round(f.elevation) + " m" : "not supplied") + " · coordinate-based model data";
    renderHourly(f);
  }
  function receive(event) {
    if (!event?.detail || !Array.isArray(event.detail.resorts)) return;
    snapshot = event.detail;
    const select = $("#h551Resort");
    const before = selectedId || select?.value || null;
    populate();
    if (before && snapshot.resorts.some((r) => r.id === before)) selectedId = before;
    if (select) select.value = selectedId || "";
    render();
  }
  function init() {
    document.addEventListener("yukiterra:snow-outlook-data",receive);
    $("#h551Resort").addEventListener("change",(event) => {
      selectedId = event.currentTarget.value;
      try { localStorage.setItem(STORAGE_KEY,selectedId); } catch (_) {}
      render();
    });
    $("#h551Refresh").addEventListener("click",() => {
      const button = $("#h551Refresh");
      if (button.disabled) return;
      button.disabled = true;
      $("#h551Status").textContent = "Refreshing the shared 37-resort forecast…";
      if (window.YukiterraSnowForecast?.refresh) window.YukiterraSnowForecast.refresh();
      else $("#h551Status").textContent = "The shared forecast service is not ready. Reload the page and try again.";
      window.setTimeout(() => { button.disabled = false; },1200);
    });
    if (window.YukiterraSnowForecast?.snapshot) {
      const current = window.YukiterraSnowForecast.snapshot();
      if (current?.resorts?.length) receive({detail:current});
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
