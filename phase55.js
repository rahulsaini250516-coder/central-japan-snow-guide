
/* Phase 55 — YUKITERRA Snow Outlook forecast-centre interface.
   Forecast summaries are supplied by Phase 19's shared Open-Meteo pipeline.
   Detailed comparison requests are made only for the three selected resorts. */
(() => {
  "use strict";
  const root = document.getElementById("snow-intelligence");
  if (!root) return;
  const $ = (selector) => root.querySelector(selector);
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const num = (value, digits) => typeof value === "number" && Number.isFinite(value) ? value.toFixed(digits == null ? 1 : digits) : "—";
  const fmtTime = (value) => value ? new Date(value).toLocaleString("en-GB",{timeZone:"Asia/Tokyo",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}) + " JST" : "Waiting for forecast";
  let snapshot = null;
  let map = null;
  let markers = [];
  let mapReady = false;
  let compareBusy = false;
  let lastComparison = null;

  function valueFor(f, key) {
    if (!f) return null;
    const value = f[key];
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }
  function sortValue(row, mode) {
    const f = row.forecast;
    if (!f) return -Infinity;
    const mapMode = {next24:"next24",next48:"next48",next72:"next72",next7:"next7",recent:"past24",depth:"currentSnowDepthCm",wind:"windGust24",cold:"tempMin24",precip:"precipProbMax24",freezing:"freezingLevelMin24"};
    const key = mapMode[mode] || "next24";
    const value = valueFor(f,key);
    if (value === null) return -Infinity;
    return mode === "cold" ? -value : value;
  }
  function fmtMetric(value, suffix, digits) {
    return value === null || value === undefined || !Number.isFinite(Number(value)) ? "—" : Number(value).toFixed(digits == null ? 1 : digits) + suffix;
  }
  function setStatus(message) {
    const status = $("#y55Status");
    if (status) status.textContent = message;
  }
  function normalisedRows() {
    if (!snapshot) return [];
    return snapshot.resorts.map((resort) => ({
      resort: resort,
      forecast: snapshot.forecasts[resort.id] || null,
      ensemble: snapshot.ensemble[resort.id] || null
    }));
  }
  function renderSummary() {
    const rows = normalisedRows();
    const available = rows.filter((r) => r.forecast);
    const best24 = available.slice().sort((a,b) => (b.forecast.next24 || 0) - (a.forecast.next24 || 0))[0];
    const best72 = available.slice().sort((a,b) => (b.forecast.next72 || 0) - (a.forecast.next72 || 0))[0];
    const coldest = available.filter((r) => valueFor(r.forecast,"tempMin24") !== null).sort((a,b) => a.forecast.tempMin24 - b.forecast.tempMin24)[0];
    const cards = [
      ["RESORTS WITH MODEL DATA", available.length + " / " + rows.length, "Forecast values available at resort coordinates"],
      ["TOP NEXT-24H SNOWFALL", best24 ? num(best24.forecast.next24) + " cm" : "—", best24 ? best24.resort.name + " · " + best24.resort.prefecture : "No current forecast result"],
      ["TOP NEXT-72H SNOWFALL", best72 ? num(best72.forecast.next72) + " cm" : "—", best72 ? best72.resort.name + " · " + best72.resort.prefecture : "No current forecast result"],
      ["COLDEST NEXT-24H MINIMUM", coldest ? num(coldest.forecast.tempMin24) + "°C" : "—", coldest ? coldest.resort.name + " · modelled air temperature" : "No current forecast result"]
    ];
    $("#y55Summary").innerHTML = cards.map((c) => '<article class="y55-summary-card"><span>' + esc(c[0]) + '</span><b>' + esc(c[1]) + '</b><small>' + esc(c[2]) + '</small></article>').join("");
    $("#y55Updated").textContent = snapshot.loadedAt ? fmtTime(snapshot.loadedAt) : "Model data loaded";
    $("#y55DataCount").textContent = available.length + " of " + rows.length + " resort locations returned forecast values.";
  }
  function populateControls() {
    const pref = $("#y55Prefecture");
    const compareIds = ["#y55CompareA","#y55CompareB","#y55CompareC"];
    const currentPref = pref.value;
    pref.innerHTML = '<option value="">All prefectures</option>' + Array.from(new Set(snapshot.resorts.map((r) => r.prefecture).filter(Boolean))).sort().map((p) => '<option value="' + esc(p) + '">' + esc(p) + '</option>').join("");
    pref.value = currentPref;
    compareIds.forEach((selector,index) => {
      const select = $(selector);
      const previous = select.value;
      select.innerHTML = snapshot.resorts.map((r) => '<option value="' + esc(r.id) + '">' + esc(r.name) + ' · ' + esc(r.prefecture) + '</option>').join("");
      if (snapshot.resorts.some((r) => r.id === previous)) select.value = previous;
      else if (snapshot.resorts[index]) select.value = snapshot.resorts[index].id;
    });
  }
  function visibleRows() {
    const query = $("#y55Search").value.trim().toLowerCase();
    const prefecture = $("#y55Prefecture").value;
    const mode = $("#y55Sort").value;
    const snowOnly = $("#y55SnowOnly").value === "snow";
    return normalisedRows().filter((row) => {
      const r = row.resort;
      const matchesPref = !prefecture || r.prefecture === prefecture;
      const text = (r.name + " " + (r.area || "") + " " + r.prefecture).toLowerCase();
      const matchesQuery = !query || text.includes(query);
      const matchesSnow = !snowOnly || (row.forecast && (row.forecast.next24 > 0 || row.forecast.next48 > 0 || row.forecast.next72 > 0 || row.forecast.next7 > 0));
      return matchesPref && matchesQuery && matchesSnow;
    }).sort((a,b) => sortValue(b,mode) - sortValue(a,mode) || a.resort.name.localeCompare(b.resort.name));
  }
  function renderTable() {
    const rows = visibleRows();
    const body = $("#y55Leaderboard");
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="13" class="y55-empty">No resorts match these filters.</td></tr>';
    } else {
      body.innerHTML = rows.map((row,index) => {
        const r = row.resort;
        const f = row.forecast;
        const e = row.ensemble;
        const spread = e && e.label ? e.label : "Not available";
        const spreadClass = /narrow/i.test(spread) ? "narrow" : (/moderate/i.test(spread) ? "moderate" : (/wide/i.test(spread) ? "wide" : ""));
        return '<tr data-resort="' + esc(r.id) + '">' +
          '<td><span class="y55-rank-chip">' + String(index + 1).padStart(2,"0") + '</span><strong><a href="./?page=resort&id=' + encodeURIComponent(r.id) + '">' + esc(r.name) + '</a></strong><small>' + esc(r.area || r.region || "") + '</small></td>' +
          '<td>' + esc(r.prefecture) + '</td>' +
          '<td class="y55-num y55-snow-main">' + fmtMetric(valueFor(f,"next24")," cm") + '</td>' +
          '<td class="y55-num">' + fmtMetric(valueFor(f,"next48")," cm") + '</td>' +
          '<td class="y55-num">' + fmtMetric(valueFor(f,"next72")," cm") + '</td>' +
          '<td class="y55-num">' + fmtMetric(valueFor(f,"next7")," cm") + '</td>' +
          '<td class="y55-num">' + fmtMetric(valueFor(f,"past24")," cm") + '</td>' +
          '<td class="y55-num">' + fmtMetric(valueFor(f,"currentSnowDepthCm")," cm",0) + '</td>' +
          '<td class="y55-num">' + fmtMetric(valueFor(f,"tempMin24"),"°C") + '</td>' +
          '<td class="y55-num">' + fmtMetric(valueFor(f,"windGust24")," km/h",0) + '</td>' +
          '<td class="y55-num">' + fmtMetric(valueFor(f,"precipProbMax24"),"%",0) + '</td>' +
          '<td class="y55-num">' + fmtMetric(valueFor(f,"freezingLevelMin24")," m",0) + '</td>' +
          '<td><span class="y55-spread ' + spreadClass + '">' + esc(spread) + '</span></td></tr>';
      }).join("");
    }
    $("#y55RowCount").textContent = rows.length + " visible · " + normalisedRows().filter((r) => r.forecast).length + " with forecast data";
  }
  function snowfallColor(value) {
    if (value === null || value === undefined) return "#82949d";
    if (value >= 20) return "#0c536f";
    if (value >= 10) return "#287e9b";
    if (value >= 3) return "#60a9bf";
    if (value > 0) return "#9bcbd6";
    return "#879ba4";
  }
  function initMap() {
    const node = $("#y55Map");
    if (!node || mapReady || !window.L) return;
    map = window.L.map(node,{scrollWheelZoom:false,preferCanvas:true}).setView([36.9,137.8],6);
    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
      maxZoom:12,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    mapReady = true;
    renderMap();
    window.setTimeout(() => map.invalidateSize(),180);
  }
  function renderTopList(rows) {
    const available = rows.filter((r) => r.forecast).slice().sort((a,b) => (b.forecast.next24 || 0) - (a.forecast.next24 || 0)).slice(0,7);
    $("#y55TopList").innerHTML = available.map((row) => '<li class="y55-top-row"><a href="./?page=resort&id=' + encodeURIComponent(row.resort.id) + '">' + esc(row.resort.name) + '<small>' + esc(row.resort.prefecture) + ' · 24-hour model snowfall</small></a><b>' + num(row.forecast.next24) + ' cm</b></li>').join("") || '<li class="y55-empty">No model results are available.</li>';
  }
  function renderMap() {
    if (!snapshot) return;
    const rows = visibleRows();
    renderTopList(rows);
    if (!mapReady) initMap();
    if (!mapReady) {
      $("#y55MapStatus").textContent = "The interactive map library is unavailable. Use the resort ranking below.";
      return;
    }
    markers.forEach((marker) => map.removeLayer(marker));
    markers = [];
    const points = [];
    rows.forEach((row) => {
      const r = row.resort;
      if (!Number.isFinite(Number(r.lat)) || !Number.isFinite(Number(r.lng))) return;
      points.push([Number(r.lat),Number(r.lng)]);
      const amount = valueFor(row.forecast,"next24");
      const color = snowfallColor(amount);
      const marker = window.L.circleMarker([Number(r.lat),Number(r.lng)],{
        radius: amount === null ? 6 : Math.min(13,6 + amount / 4),
        color:"#ffffff",weight:2,fillColor:color,fillOpacity:.95
      }).addTo(map);
      const valueText = amount === null ? "Forecast unavailable" : num(amount) + " cm next 24h";
      marker.bindPopup('<div style="min-width:170px"><strong>' + esc(r.name) + '</strong><br><span>' + esc(r.prefecture) + '</span><br><b>' + esc(valueText) + '</b><br><a href="./?page=resort&id=' + encodeURIComponent(r.id) + '">Open resort profile ↗</a></div>');
      markers.push(marker);
    });
    const filterKey = [$("#y55Prefecture").value,$("#y55Search").value.trim(),$("#y55SnowOnly").value].join("|");
    if (points.length && map._y55FilterKey !== filterKey) {
      if (points.length === 1) map.setView(points[0],8);
      else map.fitBounds(points,{padding:[24,24],maxZoom:7});
      map._y55FilterKey = filterKey;
    }
    $("#y55MapStatus").textContent = points.length + " resort location(s) shown · marker colour represents forecast snowfall over the next 24 hours, not measured fresh snow.";
  }
  function render() {
    if (!snapshot) return;
    populateControls();
    renderSummary();
    renderTable();
    renderMap();
    const ensembleText = snapshot.ensembleState === "loaded" ? "Ensemble spread summaries are available." :
      snapshot.ensembleState === "partial" ? "Ensemble spread is available for some resorts." :
      snapshot.ensembleState === "unavailable" ? "Ensemble spread is currently unavailable; deterministic forecast values remain separate." :
      "Ensemble spread is loading separately.";
    setStatus("Forecast summary received · " + ensembleText + " Values are coordinate-based model output, not resort snow-stake observations.");
  }
  function receiveSnapshot(event) {
    if (!event || !event.detail) return;
    snapshot = event.detail;
    render();
  }
  function onFiltersChanged() {
    renderTable();
    renderMap();
  }
  async function loadComparison() {
    if (!snapshot || compareBusy) return;
    const ids = Array.from(new Set(["#y55CompareA","#y55CompareB","#y55CompareC"].map((s) => $(s).value).filter(Boolean))).slice(0,3);
    const resorts = ids.map((id) => snapshot.resorts.find((r) => r.id === id)).filter(Boolean);
    if (!resorts.length) return;
    compareBusy = true;
    $("#y55CompareButton").disabled = true;
    $("#y55CompareStatus").textContent = "Requesting a seven-day detail forecast for " + resorts.length + " selected resort location(s)…";
    $("#y55CompareOutput").innerHTML = '<div class="y55-empty">Loading selected-resort comparison…</div>';
    try {
      const params = new URLSearchParams({
        latitude:resorts.map((r) => r.lat).join(","),
        longitude:resorts.map((r) => r.lng).join(","),
        timezone:"Asia/Tokyo",
        forecast_days:"7",
        current:"temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m",
        daily:"snowfall_sum,temperature_2m_min,temperature_2m_max,wind_gusts_10m_max,precipitation_probability_max"
      });
      const response = await fetch("https://api.open-meteo.com/v1/forecast?" + params.toString(),{headers:{Accept:"application/json"},cache:"no-store"});
      if (!response.ok) throw new Error("Forecast service returned HTTP " + response.status);
      const payload = await response.json();
      const list = Array.isArray(payload) ? payload : [payload];
      if (list.length !== resorts.length) throw new Error("The comparison response did not match the selected resorts.");
      const result = resorts.map((resort,index) => ({resort:resort,data:list[index]}));
      lastComparison = result;
      renderComparison(result);
      $("#y55CompareStatus").textContent = "Comparison refreshed " + fmtTime(new Date().toISOString()) + " · Open-Meteo daily coordinate forecast · not an observed resort snow report.";
    } catch (error) {
      $("#y55CompareStatus").textContent = "The detailed comparison could not be loaded: " + error.message + ". The regional leaderboard remains available.";
      $("#y55CompareOutput").innerHTML = '<div class="y55-empty">Comparison temporarily unavailable. Try again when the forecast service responds.</div>';
    } finally {
      compareBusy = false;
      $("#y55CompareButton").disabled = false;
    }
  }
  function renderComparison(rows) {
    $("#y55CompareOutput").innerHTML = rows.map((row) => {
      const daily = row.data.daily || {};
      const times = daily.time || [];
      const snow = daily.snowfall_sum || [];
      const validSnow = snow.filter((v) => typeof v === "number" && Number.isFinite(v));
      const maximum = Math.max(1,...validSnow);
      const total = validSnow.length ? validSnow.reduce((sum,value) => sum + value,0) : null;
      const bars = times.map((time,index) => {
        const amount = typeof snow[index] === "number" && Number.isFinite(snow[index]) ? snow[index] : null;
        const height = amount === null ? 2 : Math.max(2,Math.round(amount / maximum * 82));
        const day = new Date(time + "T12:00:00+09:00").toLocaleDateString("en-GB",{timeZone:"Asia/Tokyo",weekday:"short"});
        return '<div class="y55-day"><b>' + (amount === null ? "—" : num(amount)) + '</b><i style="height:' + height + 'px" title="' + esc(time) + ': ' + (amount === null ? "unavailable" : num(amount) + " cm") + '"></i><small>' + esc(day) + '</small></div>';
      }).join("");
      const gusts = (daily.wind_gusts_10m_max || []).filter((v) => typeof v === "number" && Number.isFinite(v));
      const temps = (daily.temperature_2m_min || []).filter((v) => typeof v === "number" && Number.isFinite(v));
      const avgMin = temps.length ? temps.reduce((sum,v) => sum + v,0) / temps.length : null;
      const peakGust = gusts.length ? Math.max(...gusts) : null;
      return '<article class="y55-compare-card"><header><h3>' + esc(row.resort.name) + '</h3><b>' + (total === null ? "—" : num(total) + " cm") + '</b></header><p>' + esc(row.resort.prefecture) + ' · seven-day snowfall sum · model</p><div class="y55-bars">' + bars + '</div><p>Average daily minimum ' + fmtMetric(avgMin,"°C") + ' · peak daily gust ' + fmtMetric(peakGust," km/h",0) + '</p></article>';
    }).join("");
  }
  function init() {
    if (!root.classList.contains("page-current")) return;
    document.addEventListener("yukiterra:snow-outlook-data",receiveSnapshot);
    ["#y55Prefecture","#y55Sort","#y55SnowOnly"].forEach((selector) => $(selector).addEventListener("change",onFiltersChanged));
    $("#y55Search").addEventListener("input",onFiltersChanged);
    $("#y55Refresh").addEventListener("click",() => {
      const button = $("#y55Refresh");
      button.disabled = true;
      setStatus("Refreshing the shared regional forecast and ensemble data…");
      if (window.YukiterraSnowForecast && typeof window.YukiterraSnowForecast.refresh === "function") {
        window.YukiterraSnowForecast.refresh();
      } else {
        setStatus("The shared forecast pipeline is not ready yet. Reload this page and try again.");
      }
      window.setTimeout(() => {button.disabled = false;},1800);
    });
    $("#y55CompareButton").addEventListener("click",loadComparison);
    initMap();
    if (window.YukiterraSnowForecast && typeof window.YukiterraSnowForecast.snapshot === "function") {
      const current = window.YukiterraSnowForecast.snapshot();
      if (current) receiveSnapshot({detail:current});
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
