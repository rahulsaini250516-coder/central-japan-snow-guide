/* Phase 58 — Homepage Mountain Intelligence Snapshot.
   Consumes the existing Phase 19 / Phase 55 shared forecast snapshot; no second forecast feed. */
(() => {
  "use strict";
  const root = document.getElementById("home-mountain-intelligence");
  if (!root) return;
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const numeric = (value) => typeof value === "number" && Number.isFinite(value) ? value : null;
  const fmt = (value, digits=1) => numeric(value) === null ? "—" : value.toFixed(digits);
  const compass = (degrees) => {
    if (numeric(degrees) === null) return "";
    return ["N","NE","E","SE","S","SW","W","NW"][Math.round(degrees / 45) % 8] + " · " + Math.round(degrees) + "°";
  };
  const condition = (code) => {
    const labels = {0:"Clear",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",45:"Fog",48:"Depositing rime fog",51:"Light drizzle",53:"Drizzle",55:"Dense drizzle",56:"Freezing drizzle",57:"Dense freezing drizzle",61:"Light rain",63:"Rain",65:"Heavy rain",66:"Freezing rain",67:"Heavy freezing rain",71:"Light snow",73:"Snow",75:"Heavy snow",77:"Snow grains",80:"Rain showers",81:"Rain showers",82:"Heavy rain showers",85:"Snow showers",86:"Heavy snow showers",95:"Thunderstorm",96:"Thunderstorm with hail",99:"Severe thunderstorm with hail"};
    return labels[code] || "Conditions unavailable";
  };
  const symbol = (code) => {
    if ([71,73,75,77,85,86].includes(code)) return "❄";
    if ([95,96,99].includes(code)) return "⚡";
    if ([45,48].includes(code)) return "≋";
    if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return "☂";
    if ([1,2,3].includes(code)) return "☁";
    return "☀";
  };
  let snapshot = null;
  let selectedId = "";
  function rows() {
    if (!snapshot || !Array.isArray(snapshot.resorts)) return [];
    return snapshot.resorts.map((resort) => ({resort,forecast:snapshot.forecasts?.[resort.id] || null}));
  }
  function linkFor(id) {
    return "./?page=resort&id=" + encodeURIComponent(id);
  }
  function loadedLabel() {
    if (!snapshot?.loadedAt) return "model update time unavailable";
    const date = new Date(snapshot.loadedAt);
    return Number.isNaN(date.getTime()) ? "model update time unavailable" : date.toLocaleString("en-GB",{timeZone:"Asia/Tokyo",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}) + " JST";
  }
  function renderOverview(available, all) {
    const overview = $("p58Overview");
    if (!overview) return;
    if (!available.length) {
      overview.innerHTML = '<article class="p58-overview-card"><span>RESORTS WITH DATA</span><strong>—</strong><small>Forecast data is not available yet</small></article><article class="p58-overview-card"><span>REGIONAL MEAN · NEXT 24H</span><strong>—</strong><small>Modelled snowfall</small></article><article class="p58-overview-card"><span>TOP SNOWFALL · NEXT 72H</span><strong>—</strong><small>Strongest resort outlook</small></article><article class="p58-overview-card"><span>COLDEST MINIMUM · NEXT 24H</span><strong>—</strong><small>Modelled air temperature</small></article>';
      return;
    }
    const mean = available.reduce((sum,row)=>sum+(numeric(row.forecast.next24) ?? 0),0) / available.length;
    const best72 = available.filter(row=>numeric(row.forecast.next72)!==null).sort((a,b)=>b.forecast.next72-a.forecast.next72)[0];
    const coldest = available.filter(row=>numeric(row.forecast.tempMin24)!==null).sort((a,b)=>a.forecast.tempMin24-b.forecast.tempMin24)[0];
    overview.innerHTML =
      '<article class="p58-overview-card p58-overview-primary"><span>RESORTS WITH DATA</span><strong>'+available.length+' <small>/ '+all.length+'</small></strong><small>Mapped resort forecast points</small></article>'+
      '<article class="p58-overview-card"><span>REGIONAL MEAN · NEXT 24H</span><strong>'+fmt(mean)+' <small>cm</small></strong><small>Average modelled snowfall</small></article>'+
      '<article class="p58-overview-card"><span>TOP SNOWFALL · NEXT 72H</span><strong>'+fmt(best72?.forecast.next72)+' <small>cm</small></strong><small>'+(best72?esc(best72.resort.name):"No comparable data")+'</small></article>'+
      '<article class="p58-overview-card"><span>COLDEST MINIMUM · NEXT 24H</span><strong>'+fmt(coldest?.forecast.tempMin24)+' <small>°C</small></strong><small>'+(coldest?esc(coldest.resort.name):"No comparable data")+'</small></article>';
  }
  function renderFocus(all) {
    const select = $("p58ResortSelect");
    if (!select) return;
    if (!select.options.length || select.options.length !== all.length) {
      const previous = selectedId || select.value;
      select.innerHTML = all.map(({resort})=>'<option value="'+esc(resort.id)+'">'+esc(resort.name)+' — '+esc(resort.prefecture)+'</option>').join("");
      if (all.some(row=>row.resort.id===previous)) selectedId=previous;
      else selectedId=all.find(row=>row.resort.prefecture==="Toyama")?.resort.id || all[0]?.resort.id || "";
      select.value=selectedId;
    } else if (selectedId && all.some(row=>row.resort.id===selectedId)) {
      select.value=selectedId;
    }
    const row = all.find(item=>item.resort.id===select.value) || all[0];
    if (!row) return;
    selectedId = row.resort.id;
    const r=row.resort,f=row.forecast;
    $("p58FocusName").textContent=r.name;
    $("p58FocusMeta").textContent=[r.area,r.prefecture].filter(Boolean).join(" · ") + (numeric(f?.elevation)!==null?" · Forecast grid "+Math.round(f.elevation)+" m":"");
    $("p58ProfileLink").href=linkFor(r.id);
    $("p58Elevation").textContent="Forecast grid elevation "+(numeric(f?.elevation)!==null?Math.round(f.elevation)+" m":"not reported");
    if (!f) {
      $("p58Current").innerHTML='<div class="p58-unavailable">A current model forecast is not available for this resort. Select another mountain or refresh the regional snapshot.</div>';
      $("p58Metrics").innerHTML='<div class="p58-unavailable">No current metric values available.</div>';
      $("p58SnowHorizon").innerHTML='<div class="p58-unavailable">Snowfall outlook unavailable.</div>';
      return;
    }
    const code=numeric(f.weatherCode);
    const windText=fmt(f.windNow,0)+" km/h"+(compass(f.windDirectionNow)?" · "+compass(f.windDirectionNow):"");
    $("p58Current").innerHTML=
      '<div class="p58-current-main"><span class="p58-weather-symbol" aria-hidden="true">'+symbol(code)+'</span><div><small>CURRENT MODEL CONDITIONS</small><strong>'+fmt(f.tempNow,1)+'°C</strong><span>'+esc(condition(code))+'</span></div></div>'+
      '<div><small>FEELS LIKE</small><b>'+fmt(f.apparentNow,1)+'°C</b></div>'+
      '<div><small>WIND</small><b>'+esc(windText)+'</b></div>'+
      '<div><small>WIND GUST</small><b>'+fmt(f.gustNow,0)+' km/h</b></div>';
    $("p58Metrics").innerHTML=
      '<div><span>MODEL SNOW DEPTH</span><b>'+fmt(f.currentSnowDepthCm,0)+' cm</b></div>'+
      '<div><span>HUMIDITY</span><b>'+fmt(f.humidityNow,0)+'%</b></div>'+
      '<div><span>PRECIPITATION NOW</span><b>'+fmt(f.precipNow,1)+' mm</b></div>'+
      '<div><span>MIN TEMP · NEXT 24H</span><b>'+fmt(f.tempMin24,1)+'°C</b></div>'+
      '<div><span>MAX PRECIP. CHANCE · NEXT 24H</span><b>'+fmt(f.precipProbMax24,0)+'%</b></div>'+
      '<div><span>LOWEST FREEZING LEVEL · NEXT 24H</span><b>'+fmt(f.freezingLevelMin24,0)+' m</b></div>';
    $("p58SnowHorizon").innerHTML=
      '<div><span>NEXT 24 HOURS</span><b>'+fmt(f.next24)+' cm</b></div>'+
      '<div><span>NEXT 48 HOURS</span><b>'+fmt(f.next48)+' cm</b></div>'+
      '<div><span>NEXT 72 HOURS</span><b>'+fmt(f.next72)+' cm</b></div>'+
      '<div><span>NEXT 7 DAYS</span><b>'+fmt(f.next7)+' cm</b></div>';
  }
  function renderWatch(available) {
    const node=$("p58Watchlist");
    if (!node) return;
    const snow=available.filter(row=>numeric(row.forecast.next72)!==null).sort((a,b)=>b.forecast.next72-a.forecast.next72)[0];
    const wind=available.filter(row=>numeric(row.forecast.windGust24)!==null).sort((a,b)=>b.forecast.windGust24-a.forecast.windGust24)[0];
    const cold=available.filter(row=>numeric(row.forecast.tempMin24)!==null).sort((a,b)=>a.forecast.tempMin24-b.forecast.tempMin24)[0];
    const item=(number,label,row,value,unit,detail)=>'<article class="p58-watch-item"><span>'+number+' · '+label+'</span><b>'+(row?fmt(value,1)+' '+unit:"—")+'</b><small>'+(row?esc(row.resort.name)+" · "+detail:"No comparable data")+'</small>'+(row?'<a href="'+linkFor(row.resort.id)+'">Open resort ↗</a>':"")+'</article>';
    node.innerHTML=item("01","SNOWFALL · NEXT 72H",snow,snow?.forecast.next72,"cm","highest modelled snowfall")+
      item("02","PEAK GUST · NEXT 24H",wind,wind?.forecast.windGust24,"km/h","maximum forecast gust")+
      item("03","COLDEST · NEXT 24H",cold,cold?.forecast.tempMin24,"°C","lowest modelled minimum");
  }
  function render(data) {
    snapshot=data || snapshot;
    const all=rows();
    const available=all.filter(row=>row.forecast);
    if (!all.length) {
      $("p58Status").textContent="Waiting for the shared regional forecast pipeline. The snapshot will populate when model data arrives.";
      return;
    }
    const updated=loadedLabel();
    $("p58Status").textContent=available.length+" of "+all.length+" resort locations with forecast data · updated "+updated+" · model output";
    renderOverview(available,all);
    renderFocus(all);
    renderWatch(available);
  }
  function init() {
    document.addEventListener("yukiterra:snow-outlook-data",(event)=>render(event.detail));
    $("p58ResortSelect")?.addEventListener("change",(event)=>{selectedId=event.target.value;render(snapshot);});
    $("p58Refresh")?.addEventListener("click",async()=>{
      const button=$("p58Refresh");
      if (!window.YukiterraSnowForecast?.refresh) {
        $("p58Status").textContent="The shared forecast service is not ready. Reload the page and try again.";
        return;
      }
      button.disabled=true;
      $("p58Status").textContent="Refreshing the shared mountain forecast for all resort locations…";
      try { await window.YukiterraSnowForecast.refresh(); }
      catch (_) { $("p58Status").textContent="The forecast refresh did not complete. Please try again shortly."; }
      finally { button.disabled=false; }
    });
    if (window.YukiterraSnowForecast?.snapshot) render(window.YukiterraSnowForecast.snapshot());
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
