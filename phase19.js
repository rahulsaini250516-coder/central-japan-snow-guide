/* Central Japan Snow Guide — incremental Phase 18.2–19.0 features */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  const yen = (n) => `¥${Math.round(Number(n)||0).toLocaleString("ja-JP")}`;
  const cacheKey = "cjsnow-phase23-forecast-v2";
  const ensembleCacheKey = "cjsnow-phase23-ensemble-v1";
  const notesKey = "cjsnow-personal-mountain-notes-v1";
  const app = { resorts: [], pricing: {}, forecasts: new Map(), forecastLoadedAt: null, forecastPromise: null, ensemble: new Map(), ensembleLoadedAt: null, ensemblePromise: null, ensembleState: "pending" };

  function localISODate(date=new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
    const o = Object.fromEntries(parts.map(p=>[p.type,p.value])); return `${o.year}-${o.month}-${o.day}`;
  }
  function fillResortSelect(selector, label=true) {
    const node=$(selector); if(!node) return;
    node.innerHTML=app.resorts.map(r=>`<option value="${esc(r.id)}">${esc(r.name)} — ${esc(r.prefecture)}</option>`).join("");
    if(label && app.resorts.length) node.value=app.resorts.find(r=>r.prefecture==="Toyama")?.id || app.resorts[0].id;
  }
  function cacheRead() {
    try { const v=JSON.parse(localStorage.getItem(cacheKey)||"null"); if(!v || Date.now()-v.savedAt>45*60*1000) return false; app.forecasts=new Map(Object.entries(v.rows||{})); app.forecastLoadedAt=new Date(v.savedAt); return app.forecasts.size>0; } catch(_) { return false; }
  }
  function cacheWrite() {
    try { localStorage.setItem(cacheKey,JSON.stringify({savedAt:Date.now(),rows:Object.fromEntries(app.forecasts)})); } catch(_) {}
  }
  function parseJstTime(value) {
    if(!value)return NaN;
    const text=String(value);
    return Date.parse(/[zZ]$|[+-]\d{2}:?\d{2}$/.test(text)?text:text+"+09:00");
  }
  async function getBatchForecast(rows) {
    const qs=new URLSearchParams({
      latitude:rows.map(r=>r.lat).join(","),longitude:rows.map(r=>r.lng).join(","),
      timezone:"Asia/Tokyo",past_days:"2",forecast_days:"7",
      current:"temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m",
      hourly:"snowfall,snow_depth,temperature_2m,wind_speed_10m,wind_gusts_10m,precipitation_probability,freezing_level_height",
      daily:"snowfall_sum,temperature_2m_min,temperature_2m_max,wind_gusts_10m_max,precipitation_probability_max"
    });
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
    try{
      const response=await fetch("https://api.open-meteo.com/v1/forecast?"+qs.toString(),{signal:controller.signal,headers:{Accept:"application/json"}});
      if(!response.ok)throw new Error("Open-Meteo returned HTTP "+response.status);
      const payload=await response.json(),list=Array.isArray(payload)?payload:[payload];
      if(list.length!==rows.length)throw new Error("Forecast response did not match the requested resort list");
      list.forEach((data,i)=>app.forecasts.set(rows[i].id,normaliseForecast(data)));
    }finally{clearTimeout(timer);}
  }
  function normaliseForecast(data) {
    const hourly=data.hourly||{},daily=data.daily||{},current=data.current||{};
    const times=hourly.time||[],now=parseJstTime(current.time)||Date.now(),hourMs=3600000;
    const parsed=times.map(parseJstTime);
    const sum=(start,end)=>times.reduce((acc,t,i)=>{
      const stamp=parsed[i],value=Number(hourly.snowfall?.[i]);
      return acc+(Number.isFinite(stamp)&&stamp>=start&&stamp<end&&Number.isFinite(value)?value:0);
    },0);
    const windowValues=key=>times.map((t,i)=>({stamp:parsed[i],value:Number(hourly[key]?.[i])}))
      .filter(x=>Number.isFinite(x.stamp)&&x.stamp>=now&&x.stamp<now+24*hourMs&&Number.isFinite(x.value)).map(x=>x.value);
    const past24=sum(now-24*hourMs,now),next24=sum(now,now+24*hourMs);
    const next48=sum(now,now+48*hourMs),next72=sum(now,now+72*hourMs);
    const next7=sum(now,now+7*24*hourMs);
    const forwardHours=times.reduce((count,time,i)=>count+(Number.isFinite(parsed[i])&&parsed[i]>=now&&parsed[i]<now+7*24*hourMs?1:0),0);
    const forecastDays=Math.floor(forwardHours/24);
    const gusts=windowValues("wind_gusts_10m"),temps=windowValues("temperature_2m");
    const probs=windowValues("precipitation_probability"),freezing=windowValues("freezing_level_height");
    const depthIdx=parsed.findIndex(stamp=>Number.isFinite(stamp)&&stamp>=now);
    const depth=depthIdx>=0?Number(hourly.snow_depth?.[depthIdx]):NaN;
    return {
      past24,next24,next48,next72,next7,forecastDays,
      currentSnowDepthCm:Number.isFinite(depth)?depth*100:null,
      tempNow:Number.isFinite(current.temperature_2m)?current.temperature_2m:null,
      apparentNow:Number.isFinite(current.apparent_temperature)?current.apparent_temperature:null,
      windNow:Number.isFinite(current.wind_speed_10m)?current.wind_speed_10m:null,
      gustNow:Number.isFinite(current.wind_gusts_10m)?current.wind_gusts_10m:null,
      tempMin24:temps.length?Math.min(...temps):null,
      windGust24:gusts.length?Math.max(...gusts):null,
      precipProbMax24:probs.length?Math.max(...probs):null,
      freezingLevelMin24:freezing.length?Math.min(...freezing):null,
      elevation:data.elevation??null,
      updated:current.time||null
    };
  }
  function readEnsembleCache() {
    try{
      const value=JSON.parse(localStorage.getItem(ensembleCacheKey)||"null");
      if(!value||Date.now()-value.savedAt>6*60*60*1000||!value.rows)return false;
      app.ensemble=new Map(Object.entries(value.rows));
      app.ensembleLoadedAt=new Date(value.savedAt);
      app.ensembleState="loaded";
      return app.ensemble.size>0;
    }catch(_){return false;}
  }
  function writeEnsembleCache() {
    try{localStorage.setItem(ensembleCacheKey,JSON.stringify({savedAt:Date.now(),rows:Object.fromEntries(app.ensemble)}));}catch(_){}
  }
  async function getBatchEnsemble(rows) {
    const qs=new URLSearchParams({
      latitude:rows.map(r=>r.lat).join(","),longitude:rows.map(r=>r.lng).join(","),
      timezone:"Asia/Tokyo",forecast_days:"7",models:"dwd_icon_eps_ensemble_mean_seamless",
      hourly:"snowfall,snowfall_spread,snow_depth,snow_depth_spread"
    });
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
    try{
      const response=await fetch("https://ensemble-api.open-meteo.com/v1/ensemble?"+qs.toString(),{signal:controller.signal,headers:{Accept:"application/json"}});
      if(!response.ok)throw new Error("Ensemble API returned HTTP "+response.status);
      const payload=await response.json(),list=Array.isArray(payload)?payload:[payload];
      if(list.length!==rows.length)throw new Error("Ensemble response did not match requested resorts");
      list.forEach((data,index)=>{
        const hourly=data.hourly||{},times=hourly.time||[],now=parseJstTime((data.current||{}).time)||Date.now();
        const means=[],spreads=[];
        times.forEach((time,i)=>{
          const stamp=parseJstTime(time);
          if(Number.isFinite(stamp)&&stamp>=now&&stamp<now+24*3600000){
            const mean=Number(hourly.snowfall?.[i]),spread=Number(hourly.snowfall_spread?.[i]);
            if(Number.isFinite(mean))means.push(mean);
            if(Number.isFinite(spread))spreads.push(spread);
          }
        });
        const meanHourly=means.length?means.reduce((a,b)=>a+b,0)/means.length:null;
        const spreadHourly=spreads.length?spreads.reduce((a,b)=>a+b,0)/spreads.length:null;
        const depthIndex=times.findIndex(time=>parseJstTime(time)>=now);
        const depthSpread=depthIndex>=0?Number(hourly.snow_depth_spread?.[depthIndex])*100:null;
        let label="Spread unavailable",ratio=null;
        if(meanHourly!==null&&spreadHourly!==null){
          if(meanHourly<0.05&&spreadHourly<0.05)label="Little snowfall signal";
          else{
            ratio=spreadHourly/Math.max(meanHourly,0.05);
            label=ratio<0.5?"Narrow spread":ratio<1?"Moderate spread":"Wide spread";
          }
        }
        app.ensemble.set(rows[index].id,{meanHourly,spreadHourly,spreadRatio:ratio,label,depthSpreadCm:Number.isFinite(depthSpread)?depthSpread:null});
      });
    }finally{clearTimeout(timer);}
  }
  async function loadEnsembleForecast(force=false) {
    if(app.ensemblePromise)return app.ensemblePromise;
    if(!force&&readEnsembleCache()){renderSnowIntelligence();return;}
    app.ensembleState="loading";
    app.ensemble.clear();
    app.ensemblePromise=(async()=>{
      try{
        const groups=[];for(let i=0;i<app.resorts.length;i+=10)groups.push(app.resorts.slice(i,i+10));
        const outcomes=[];
        for(let i=0;i<groups.length;i+=2)outcomes.push(...await Promise.allSettled(groups.slice(i,i+2).map(getBatchEnsemble)));
        app.ensembleLoadedAt=new Date();
        writeEnsembleCache();
        const failed=outcomes.filter(x=>x.status==="rejected").length;
        app.ensembleState=app.ensemble.size?"loaded":"unavailable";
        if(failed)app.ensembleState=app.ensemble.size?"partial":"unavailable";
      }catch(error){
        app.ensembleState="unavailable";
      }finally{
        app.ensemblePromise=null;
        renderSnowIntelligence();
      }
    })();
    return app.ensemblePromise;
  }
  async function loadSnowForecast(force=false) {
    if(app.forecastPromise)return app.forecastPromise;
    if(!force&&cacheRead()){
      renderSnowIntelligence();
      void loadEnsembleForecast(false);
      return;
    }
    const status=$("#snowIntelStatus"),grid=$("#snowIntelGrid");
    if(status)status.textContent="Loading regional model forecast for the listed resorts…";
    if(grid)grid.innerHTML='<div class="phase19-loading">Fetching regional forecast data…</div>';
    app.forecastPromise=(async()=>{
      app.forecasts.clear();
      if(force){app.ensemble.clear();app.ensembleState="loading";}
      try{
        const groups=[];for(let i=0;i<app.resorts.length;i+=10)groups.push(app.resorts.slice(i,i+10));
        const outcomes=[];
        for(let i=0;i<groups.length;i+=2)outcomes.push(...await Promise.allSettled(groups.slice(i,i+2).map(getBatchForecast)));
        app.forecastLoadedAt=new Date();
        cacheWrite();
        const failed=outcomes.filter(x=>x.status==="rejected").length;
        renderSnowIntelligence();
        if(failed&&status)status.textContent=app.forecasts.size+" of "+app.resorts.length+" resorts loaded; "+failed+" forecast batch(es) failed. Unavailable resorts are left blank. Data are model output, not resort observations.";
        void loadEnsembleForecast(force);
      }catch(error){
        if(status)status.textContent="Regional forecast could not be fully loaded: "+error.message+". Try refreshing, or open an individual resort forecast.";
        if(grid)grid.innerHTML='<div class="phase19-empty">No regional forecast data is available right now. Your resort directory and individual forecast pages remain available.</div>';
      }finally{app.forecastPromise=null;}
    })();
    return app.forecastPromise;
  }
    function renderHomeSnowSummary() {
    const grid=$("#homeSnowGrid"),status=$("#homeSnowStatus"); if(!grid)return;
    const ready=app.resorts.map(r=>({r,f:app.forecasts.get(r.id)})).filter(x=>x.f);
    if(!ready.length){grid.innerHTML='<article class="home-snow-placeholder"><span class="home-snow-placeholder-icon">☁</span><b>Snowfall data temporarily unavailable</b><small>Open the full snow outlook to retry the regional forecast.</small><a href="?page=snow-intelligence">Open snow outlook ↗</a></article>';if(status)status.textContent="No regional model results are available yet.";return;}
    ready.sort((a,b)=>(Number(b.f.next24)||0)-(Number(a.f.next24)||0));
    const top=ready.slice(0,3),mean=ready.reduce((sum,x)=>sum+(Number(x.f.next24)||0),0)/ready.length;
    const stamp=app.forecastLoadedAt?app.forecastLoadedAt.toLocaleTimeString("en-JP",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Tokyo"})+" JST":"just now";
    if(status)status.textContent=`${ready.length} of ${app.resorts.length} resorts · retrieved ${stamp} · model forecast`;
    grid.innerHTML=`<article class="home-snow-average"><span class="home-snow-label">REGIONAL AVERAGE</span><strong>${mean.toFixed(1)}<small> cm</small></strong><span>Next 24 hours · ${ready.length} available resorts</span><a href="?page=snow-intelligence">View regional ranking ↗</a></article>`+top.map((x,i)=>`<article class="home-snow-resort"><span class="home-snow-rank">0${i+1} · NEXT 24H</span><b>${esc(x.r.name)}</b><span>${esc(x.r.prefecture)} · ${esc(x.r.area||"")}</span><strong>${(Number(x.f.next24)||0).toFixed(1)} <small>cm</small></strong><span class="home-snow-secondary">48h ${(Number(x.f.next48)||0).toFixed(1)} cm · 7d ${(Number(x.f.next7)||0).toFixed(1)} cm</span><a href="?page=snow-report">View resort forecast ↗</a></article>`).join("");
  }

  function renderSnowIntelligence() {
    const grid=$("#snowIntelGrid"),status=$("#snowIntelStatus"),pref=$("#snowIntelPrefecture"),sort=$("#snowIntelSort");
    if(!grid)return;
    renderHomeSnowSummary();
    const selected=pref?.value||"",order=sort?.value||"next24";
    const rows=app.resorts.filter(r=>!selected||r.prefecture===selected).map(r=>({r,f:app.forecasts.get(r.id),e:app.ensemble.get(r.id)}));
    const field={next24:"next24",next48:"next48",next72:"next72",next7:"next7",recent24:"past24",depth:"currentSnowDepthCm",wind:"windGust24"}[order]||"next24";
    rows.sort((a,b)=>{
      const av=Number(a.f?.[field]??-1),bv=Number(b.f?.[field]??-1);
      return (bv-av)||a.r.name.localeCompare(b.r.name);
    });
    const ready=rows.filter(x=>x.f).length,spreadReady=rows.filter(x=>x.e?.label).length;
    const timeLabel=app.forecastLoadedAt?app.forecastLoadedAt.toLocaleTimeString("en-JP",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Tokyo"})+" JST":"not loaded";
    if(status)status.textContent=ready+" of "+rows.length+" resorts with deterministic model data · "+spreadReady+" ensemble spread summaries · browser refresh "+timeLabel+". Snowfall is model output, not an on-slope measurement.";
    const byPref={};rows.forEach(({r,f})=>{if(!f)return;(byPref[r.prefecture]??=[]).push(f.next24)});
    const regional=Object.entries(byPref).map(([name,values])=>({name,mean:values.reduce((a,b)=>a+b,0)/values.length,peak:Math.max(...values)})).sort((a,b)=>b.mean-a.mean);
    const regions=$("#snowIntelRegions");
    if(regions)regions.innerHTML=regional.map(x=>'<article class="snow-region-card"><span>'+esc(x.name)+'</span><b>'+x.mean.toFixed(1)+' cm</b><small>mean next-24h model snowfall · mapped resort points</small></article>').join("");
    grid.innerHTML=rows.map(({r,f,e},index)=>{
      if(!f)return '<article class="snow-intel-card no-model"><div class="snow-rank">—</div><div class="snow-resort-meta"><b>'+esc(r.name)+'</b><span>'+esc(r.prefecture)+' · '+esc(r.area||"")+'</span><small>Forecast unavailable</small></div><div class="snow-metrics"><span>24h <b>—</b></span><span>48h <b>—</b></span><span>72h <b>—</b></span></div><a href="./?page=resort&id='+encodeURIComponent(r.id)+'" class="text-button">Open resort profile ↗</a></article>';
      const spreadLabel=e?.label|| (app.ensembleState==="unavailable"?"Ensemble spread unavailable":"Ensemble spread loading");
      const depth=f.currentSnowDepthCm===null?"—":f.currentSnowDepthCm.toFixed(0)+" cm";
      const gust=f.windGust24===null?"—":Math.round(f.windGust24)+" km/h";
      const temp=f.tempMin24===null?"—":f.tempMin24.toFixed(1)+"°C";
      const freeze=f.freezingLevelMin24===null?"—":Math.round(f.freezingLevelMin24)+" m";
      const precipitation=f.precipProbMax24===null?"—":Math.round(f.precipProbMax24)+"%";
      const value=Number(f[field])||0,bar=Math.min(100,Math.max(2,value/(field==="next7"?100:field==="depth"?300:field==="wind"?100:35)*100));
      const spreadClass=e?.label==="Narrow spread"?"spread-narrow":e?.label==="Moderate spread"?"spread-medium":e?.label==="Wide spread"?"spread-wide":"spread-none";
      return '<article class="snow-intel-card"><div class="snow-rank">'+(index+1)+'</div><div class="snow-resort-meta"><b>'+esc(r.name)+'</b><span>'+esc(r.prefecture)+' · '+esc(r.area||"")+'</span><small>Peak gust next 24h: '+esc(gust)+'</small></div><div class="snow-metrics"><span>Next 24h <b>'+f.next24.toFixed(1)+' cm</b></span><span>Next 48h <b>'+f.next48.toFixed(1)+' cm</b></span><span>Next 72h <b>'+f.next72.toFixed(1)+' cm</b></span><span>Next 7d <b>'+f.next7.toFixed(1)+' cm</b></span><span>Previous 24h <b>'+f.past24.toFixed(1)+' cm</b></span><span>Model snow depth <b>'+esc(depth)+'</b></span><span>Min temp next 24h <b>'+esc(temp)+'</b></span><span>Lowest freezing level <b>'+esc(freeze)+'</b></span><span>Max precip probability <b>'+esc(precipitation)+'</b></span></div><div class="snow-ranking-bar"><i style="width:'+bar+'%"></i></div><div class="snow-ensemble-note '+spreadClass+'"><span>ENSEMBLE SPREAD</span><b>'+esc(spreadLabel)+'</b><small>'+(e?.spreadHourly!==null&&e?.spreadHourly!==undefined?'Average hourly snowfall spread '+e.spreadHourly.toFixed(2)+' cm':"Variation across ensemble members; not a probability or guarantee.")+(e?.depthSpreadCm!==null&&e?.depthSpreadCm!==undefined?' · snow-depth spread '+e.depthSpreadCm.toFixed(0)+' cm':"")+'</small></div><small class="snow-card-note">Forecast timestamp '+esc(f.updated||"unavailable")+' JST · grid elevation '+esc(f.elevation??"not reported")+' m · model output at mapped coordinates</small><a href="./?page=resort&id='+encodeURIComponent(r.id)+'" class="text-button">Open full resort profile ↗</a></article>';
    }).join("")||'<div class="phase19-empty">No resorts match this filter.</div>';
  }
    function initSnowIntelligence() {
    const select=$("#snowIntelPrefecture");if(!select)return;
    [...new Set(app.resorts.map(r=>r.prefecture))].sort().forEach(p=>select.add(new Option(p,p)));
    select.addEventListener("change",renderSnowIntelligence);
    $("#snowIntelSort")?.addEventListener("change",renderSnowIntelligence);
    $("#snowIntelRefresh")?.addEventListener("click",()=>loadSnowForecast(true));
    loadSnowForecast(false);
  }

  // Phase 18.3 — discovery links around a resort; actual places are returned by map providers.
  const nearbyTypes=[
    ["hot_springs","Onsen & hot springs","温泉"],["lodging","Hotels, ryokan & minshuku","宿泊施設"],
    ["restaurants","Restaurants & local food","レストラン・飲食店"],["ski rental","Ski & snowboard rentals","レンタルショップ"],
    ["train station","Nearest train station","最寄り駅"],["parking","Parking","駐車場"],
    ["convenience store","Convenience stores","コンビニ"],["gas station","Fuel stations","ガソリンスタンド"]
  ];
  function mapSearchUrl(r,term) {
    const query=`${term} near ${r.name}, ${r.area||""}, ${r.prefecture}, Japan`;
    const url=new URL("https://www.google.com/maps/search/");url.searchParams.set("api","1");url.searchParams.set("query",query);return url.toString();
  }
  function renderNearbyGuide() {
    const sel=$("#nearbyResort"),grid=$("#nearbyCategoryGrid"),detail=$("#nearbyDetailLinks");if(!sel||!grid)return;
    const r=app.resorts.find(x=>x.id===sel.value)||app.resorts[0];if(!r)return;
    $("#nearbyLocationLabel").textContent=`${r.name} · ${r.area}, ${r.prefecture}`;
    grid.innerHTML=nearbyTypes.map(([term,en,ja])=>`<a class="nearby-category-card" href="${esc(mapSearchUrl(r,term))}" target="_blank" rel="noopener noreferrer"><span class="nearby-symbol">${({hot_springs:"♨",lodging:"⌂",restaurants:"餐", "ski rental":"⛷","train station":"駅",parking:"P","convenience store":"＋","gas station":"⛽"})[term]||"↗"}</span><b>${esc(en)}</b><small>Search around ${esc(r.name)} ↗</small></a>`).join("");
    detail.innerHTML=`<a href="${esc(r.official)}" target="_blank" rel="noopener noreferrer">Official resort website ↗</a><a href="?page=road-cameras">Winter road cameras ↗</a><a href="?page=webcams">Resort webcams ↗</a><a href="?page=trip-budget">Estimate a trip budget ↗</a>`;
  }
  function initNearbyGuide() {
    const sel=$("#nearbyResort");if(!sel)return;
    fillResortSelect("#nearbyResort");sel.addEventListener("change",renderNearbyGuide);renderNearbyGuide();
  }

  // Phase 18.4 — group budget, clear published-price and user-estimate boundaries.
  function rateFor(pricing,date,field) {
    if(!pricing)return null;
    const d=new Date(`${date}T12:00:00`),weekend=d.getDay()===0||d.getDay()===6;
    const key=weekend?`weekend${field}`:`weekday${field}`;
    const generic=field;
    const online=field==="AdultDay"?pricing.onlineAdultDay:field==="ChildDay"?pricing.onlineChildDay:null;
    const counter=field==="AdultDay"?pricing.counterAdultDay:field==="ChildDay"?pricing.counterChildDay:null;
    const value=pricing[key]??pricing[generic]??online??counter;
    return Number.isFinite(value)?Number(value):null;
  }
  function estimateMultiTrip(e) {
    e?.preventDefault();
    const id=$("#multiTripResort")?.value,r=app.resorts.find(x=>x.id===id);if(!r)return;
    const date=$("#multiTripDate").value||localISODate(),days=Math.max(1,Math.min(5,Number($("#multiTripDays").value)||1));
    const adults=Math.max(1,Math.min(12,Number($("#multiTripAdults").value)||1)),children=Math.max(0,Math.min(12,Number($("#multiTripChildren").value)||0)),seniors=Math.max(0,Math.min(12,Number($("#multiTripSeniors").value)||0));
    const pricing=app.pricing[id]||{},rent=$("#multiTripRental").checked,notes=[];let ticket=0,ticketComplete=true,rental=0,rentalComplete=!rent;
    for(let day=0;day<days;day++){
      const dayDate=new Date(`${date}T12:00:00`);dayDate.setDate(dayDate.getDate()+day);const iso=localISODate(dayDate);
      const a=rateFor(pricing,iso,"AdultDay"),c=rateFor(pricing,iso,"ChildDay"),s=rateFor(pricing,iso,"SeniorDay");
      if(a===null || (children>0&&c===null) || (seniors>0&&s===null)) ticketComplete=false;
      else ticket+=a*adults+(c||0)*children+(s||0)*seniors;
      if(rent){const ra=Number.isFinite(pricing.rentalAdultDay)?pricing.rentalAdultDay:null,rc=Number.isFinite(pricing.rentalChildDay)?pricing.rentalChildDay:null;
        if(ra===null||(children>0&&rc===null))rentalComplete=false;else rental+=ra*(adults+seniors)+(rc||0)*children;
      }
    }
    if(!ticketComplete)notes.push("At least one party ticket price is not published for this resort/date; ticket total is incomplete.");
    if(rent&&!rentalComplete)notes.push("Rental rates are incomplete; missing rates are not estimated.");
    const km=Number($("#multiTripKm").value),eff=Number($("#multiTripEfficiency").value),fuelPrice=Number($("#multiTripFuelPrice").value),tolls=Number($("#multiTripTolls").value)||0,parking=Number($("#multiTripParking").value)||0,stay=Number($("#multiTripStay").value)||0,rooms=Math.max(1,Number($("#multiTripRooms").value)||1),meals=Number($("#multiTripMeals").value)||0;
    const fuelKnown=Number.isFinite(km)&&km>0&&eff>0&&fuelPrice>0,fuel=fuelKnown?(km/eff)*fuelPrice:0,nightCount=Math.max(0,days-1),lodging=stay*rooms*nightCount,mealTotal=meals*(adults+children+seniors)*days;
    const transitFare=Number($("#multiTripTransitFare").value),people=adults+children+seniors;
    const transitKnown=$("#multiTripMode").value!=="transit"||(Number.isFinite(transitFare)&&transitFare>0);
    const transitTotal=$("#multiTripMode").value==="transit"&&transitKnown?transitFare*people:0;
    const customKnown=$("#multiTripMode").value==="driving"?fuelKnown:transitKnown;
    const knownSubtotal=(ticketComplete?ticket:0)+(rent&&rentalComplete?rental:0)+fuel+transitTotal+tolls+parking+lodging+mealTotal;
    const priceSource=pricing.ticketUrl||r.official;
    const output=$("#multiTripResult");
    const moneyRows=[
      ["Lift tickets",ticket,ticketComplete?"published rate available":"incomplete · check operator"],
      ["Equipment rental",rent?rental:0,!rent?"not included":rentalComplete?"published rate available":"incomplete · check operator"],
      ["Fuel",fuel,fuelKnown?"based on your distance, fuel economy and fuel price":"enter round-trip km and fuel assumptions"],
      ["Public transport",transitTotal,$("#multiTripMode").value==="transit"?(transitKnown?"your return fare per person × party":"enter a return fare per person"):"not selected"],
      ["Expressway tolls",tolls,"your estimate"],["Parking",parking,"your estimate"],["Accommodation",lodging,`${nightCount} night(s) × ${rooms} room(s) · your rate`],["Meals",mealTotal,"your estimate"]
    ];
    const full=ticketComplete&&(!rent||rentalComplete)&&customKnown;
    const itinerary=Array.from({length:days},(_,i)=>{const d=new Date(`${date}T12:00:00`);d.setDate(d.getDate()+i);const dateTxt=d.toLocaleDateString("en-JP",{timeZone:"Asia/Tokyo",month:"short",day:"numeric",weekday:"short"});return `<article class="itinerary-day"><span>DAY ${i+1}</span><b>${esc(dateTxt)}</b><small>${i===0?"Travel to the resort · check official opening and snow report":i===days-1&&days>1?"Final mountain session · confirm return-road conditions":"Mountain day · check lift operations and weather before first lift"}</small></article>`}).join("");
    const origin=$("#multiTripOrigin").value.trim(),mode=$("#multiTripMode").value,route=new URL("https://www.google.com/maps/dir/");if(origin)route.searchParams.set("api","1");route.searchParams.set("origin",origin||"Japan");route.searchParams.set("destination",`${r.name}, ${r.area}, ${r.prefecture}, Japan`);route.searchParams.set("travelmode",mode);
    output.innerHTML=`<div class="trip-estimate-head"><span>${esc(r.prefecture)} · ${esc(r.name)}</span><b>${full?yen(knownSubtotal):yen(knownSubtotal)+" + unknown costs"}</b><small>${full?"Estimate from published and user-entered values":"Partial known subtotal — not a complete trip quote"}</small></div><div class="trip-estimate-lines">${moneyRows.map(([label,value,note])=>`<div><span>${esc(label)}<small>${esc(note)}</small></span><b>${yen(value)}</b></div>`).join("")}</div><div class="trip-estimate-actions"><a class="button button-dark" href="${esc(route.toString())}" target="_blank" rel="noopener noreferrer">Open route in Google Maps ↗</a><a class="button button-outline" href="${esc(priceSource)}" target="_blank" rel="noopener noreferrer">Check operator prices ↗</a><a class="button button-outline" href="?page=snow-intelligence">Check snow outlook ↗</a></div>${notes.length?`<div class="trip-estimate-warning">${notes.map(esc).join("<br>")}</div>`:""}<div class="itinerary-list"><h3>${days}-day outline</h3>${itinerary}</div><p class="phase19-footnote">Ticket and rental prices are source-linked snapshots where available. This estimate excludes any unknown rates, discounts, deposits, insurance, taxes or other costs not entered above. Your inputs are not transmitted to the website.</p>`;
  }
  function initMultiTrip() {
    const form=$("#multiTripForm");if(!form)return;fillResortSelect("#multiTripResort");
    const date=$("#multiTripDate");date.min=localISODate();if(!date.value){const d=new Date();d.setDate(d.getDate()+7);date.value=localISODate(d);}
    form.addEventListener("submit",estimateMultiTrip);
  }

  // Phase 18.5 — personal observations. This deliberately does not pretend to be a public report feed.
  function readNotes(){try{const n=JSON.parse(localStorage.getItem(notesKey)||"[]");return Array.isArray(n)?n:[]}catch(_){return[]}}
  function writeNotes(rows){try{localStorage.setItem(notesKey,JSON.stringify(rows));return true}catch(_){return false}}
  function renderNotes(){const root=$("#mountainNotesList");if(!root)return;const rows=readNotes().sort((a,b)=>b.timestamp-a.timestamp);root.innerHTML=rows.length?rows.map(n=>`<article class="mountain-note-card"><div><span>${esc(n.resortName)} · ${esc(n.prefecture)}</span><small>${new Date(n.timestamp).toLocaleString("en-JP",{timeZone:"Asia/Tokyo"})} JST</small></div><div class="mountain-note-tags"><b>${esc(n.crowd)}</b><b>${esc(n.snow)}</b>${n.queue!==null?`<b>Queue ${n.queue} min</b>`:""}</div><p>${esc(n.note||"No extra note.")}</p><button class="text-button" type="button" data-delete-note="${esc(n.id)}">Delete</button></article>`).join(""):'<div class="phase19-empty">No personal observations saved yet.</div>';root.querySelectorAll("[data-delete-note]").forEach(b=>b.addEventListener("click",()=>{writeNotes(readNotes().filter(x=>x.id!==b.dataset.deleteNote));renderNotes()}));}
  function initMountainNotes(){const form=$("#mountainNoteForm");if(!form)return;fillResortSelect("#mountainNoteResort");form.addEventListener("submit",e=>{e.preventDefault();const id=$("#mountainNoteResort").value,r=app.resorts.find(x=>x.id===id);if(!r)return;const raw=$("#mountainNoteQueue").value,queue=raw===""?null:Math.max(0,Math.min(240,Number(raw)));const item={id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,timestamp:Date.now(),resortId:r.id,resortName:r.name,prefecture:r.prefecture,crowd:$("#mountainNoteCrowd").value,snow:$("#mountainNoteSnow").value,queue,note:$("#mountainNoteText").value.trim()};const rows=readNotes();rows.push(item);if(writeNotes(rows)){form.reset();renderNotes()}else alert("Browser storage is unavailable. Your observation could not be saved.");});
    $("#mountainNoteClear")?.addEventListener("click",()=>{if(confirm("Delete all personal mountain notes saved in this browser?")){writeNotes([]);renderNotes()}});
    $("#mountainNoteExport")?.addEventListener("click",()=>{const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),scope:"personal-local-only",reports:readNotes()},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="my-mountain-observations.json";a.click();URL.revokeObjectURL(url)});renderNotes();}

  function initialise(){
    Promise.all([fetch("data/resorts.json").then(r=>{if(!r.ok)throw new Error("Resort data could not be loaded");return r.json()}),fetch("data/resort-pricing.json").then(r=>r.ok?r.json():{})]).then(([resorts,pricing])=>{
      app.resorts=resorts;app.pricing=pricing;initSnowIntelligence();initNearbyGuide();initMultiTrip();initMountainNotes();
    }).catch(err=>{console.warn("Phase 18.2–19.0 enhancements unavailable:",err);["#snowIntelStatus"].forEach(s=>{if($(s))$(s).textContent="The additional data could not be loaded. Please refresh when online."})});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initialise,{once:true});else initialise();
})();
