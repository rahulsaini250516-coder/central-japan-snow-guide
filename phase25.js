/* Phase 25 — source-aware live resort conditions monitor */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const API = "https://api.open-meteo.com/v1/forecast";
  const state = { resorts: [], seasonal: {}, weather: {}, updated: null, busy: false };
  const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmt = value => value ? new Date(value).toLocaleString("en-GB",{timeZone:"Asia/Tokyo",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" JST" : "Time not available";
  const fmtDate = value => value ? new Date(value+"T12:00:00+09:00").toLocaleDateString("en-GB",{timeZone:"Asia/Tokyo",day:"numeric",month:"short",year:"numeric"}) : "No date recorded";
  const n = (value,d=0) => value!==null && value!==undefined && value!=="" && Number.isFinite(Number(value)) ? Number(value).toFixed(d) : "—";
  function snapshot(r){return state.seasonal.records?.[r.id]||{};}
  function statusInfo(r){
    const s=snapshot(r),v=String(s.operatorState||"not-verified").toLowerCase();
    if(v==="postponed")return {label:"Opening postponed",kind:"attention",explain:s.statusSummary||"Check operator update."};
    if(v==="suspended")return {label:"Operation suspended",kind:"attention",explain:s.statusSummary||"Check operator update."};
    if(v==="partly-open"||v==="partial"||v==="partially-open")return {label:"Partial operation reported",kind:"attention",explain:s.statusSummary||"Check which lifts and trails are operating."};
    if(v==="closed")return {label:"Closed / not operating",kind:"attention",explain:s.statusSummary||"Check operator update."};
    if(v==="open"||v==="operating")return {label:"Operator reported open",kind:"reported",explain:s.statusSummary||"Recheck today's lift and trail list."};
    if(v==="scheduled"||v==="date-published")return {label:"Schedule published · operation unverified",kind:"unknown",explain:s.statusSummary||"A planned date is not confirmation of operation."};
    return {label:"No verified operating state",kind:"unknown",explain:s.statusSummary||"No dated operator status captured."};
  }
  function sourceInfo(r){
    const s=snapshot(r),label=s.statusSourceLabel||"Operator source not recorded";
    const type=s.statusSourceType||"operator-link-only";
    const statusDate=s.statusAsOf;
    let age=null;
    if(statusDate){age=Math.floor((Date.now()-new Date(statusDate+"T12:00:00+09:00").getTime())/86400000);}
    let category=type==="official"?"Official dated source":type==="secondary"||type==="secondary-snapshot"?"Secondary dated snapshot":"Operator link · no dated status";
    let freshness=!statusDate?"No dated snapshot":age<=1?"Recent dated snapshot":age<=3?"Snapshot "+age+" days old":"Snapshot may be stale · "+age+" days old";
    return {label,type,category,date:statusDate,age,freshness,url:s.statusSourceUrl||r.official||""};
  }
  function weatherInfo(id){return state.weather[id]||null;}
  function fillFilters(){
    const select=$("p25Prefecture"),known=new Set();
    [...new Set(state.resorts.map(r=>r.prefecture).filter(Boolean))].sort().forEach(p=>{if(known.has(p))return;known.add(p);const o=document.createElement("option");o.value=p;o.textContent=p;select.append(o);});
    ["p25Search","p25Prefecture","p25StatusFilter"].forEach(id=>$(id).addEventListener(id==="p25Search"?"input":"change",render));
    $("p25Refresh").addEventListener("click",()=>refresh(true));
  }
  async function refresh(force){
    if(state.busy)return;
    state.busy=true;$("p25Refresh").disabled=true;$("p25Status").textContent="Refreshing model weather for "+state.resorts.length+" resort locations…";
    try{
      const params=new URLSearchParams({latitude:state.resorts.map(r=>r.lat).join(","),longitude:state.resorts.map(r=>r.lng).join(","),timezone:"Asia/Tokyo",forecast_days:"2",past_days:"1",current:"temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,relative_humidity_2m,precipitation",hourly:"snowfall,snow_depth"});
      const res=await fetch(API+"?"+params.toString(),{cache:"no-store"});if(!res.ok)throw new Error("Weather service HTTP "+res.status);
      const payload=await res.json(),rows=Array.isArray(payload)?payload:[payload],weather={};
      rows.forEach((d,i)=>{
        const r=state.resorts[i];if(!r)return;
        const c=d.current||{},h=d.hourly||{},times=h.time||[],snow=h.snowfall||[],pivot=Math.max(0,times.findIndex(t=>t>=String(c.time||"")));
        let recent=0;for(let k=Math.max(0,pivot-24);k<pivot;k++)recent+=Number(snow[k])||0;
        const depth=Array.isArray(h.snow_depth)?h.snow_depth[pivot]:null;
        weather[r.id]={temperature:c.temperature_2m,feels:c.apparent_temperature,wind:c.wind_speed_10m,gust:c.wind_gusts_10m,humidity:c.relative_humidity_2m,precip:c.precipitation,code:c.weather_code,recentSnow:recent,depth:depth!==null&&depth!==undefined&&depth!==""&&Number.isFinite(Number(depth))?Number(depth)*100:null,updated:c.time||null};
      });
      state.weather=weather;state.updated=new Date().toISOString();render();
      $("p25Status").textContent="Model refreshed "+fmt(state.updated)+" · "+Object.keys(weather).length+" resort coordinates. This does not refresh operator lift reports.";
    }catch(error){
      render();$("p25Status").textContent="Weather refresh failed: "+error.message+". The dated operator records and source links remain available; forecast values may be unavailable.";
    }finally{state.busy=false;$("p25Refresh").disabled=false;}
  }
  function render(){
    const q=$("p25Search").value.trim().toLowerCase(),pref=$("p25Prefecture").value,filter=$("p25StatusFilter").value;
    const rows=state.resorts.filter(r=>{
      const s=sourceInfo(r),v=statusInfo(r);
      return (!pref||r.prefecture===pref)&&(!q||(r.name+" "+r.area+" "+r.prefecture).toLowerCase().includes(q))&&(filter==="all"||(filter==="attention"&&v.kind==="attention")||(filter==="dated"&&!!s.date)||(filter==="unknown"&&!s.date));
    });
    const withWeather=state.resorts.filter(r=>weatherInfo(r.id)).length;
    const dated=state.resorts.filter(r=>sourceInfo(r).date).length;
    const attention=state.resorts.filter(r=>statusInfo(r).kind==="attention").length;
    $("p25Summary").innerHTML='<div><span>RESORTS IN DIRECTORY</span><b>'+state.resorts.length+'</b></div><div><span>MODEL WEATHER RECEIVED</span><b>'+withWeather+'</b></div><div><span>DATED STATUS SNAPSHOTS</span><b>'+dated+'</b></div><div><span>ATTENTION NOTICES</span><b>'+attention+'</b></div>';
    $("p25Grid").innerHTML=rows.map(r=>{
      const s=sourceInfo(r),op=statusInfo(r),w=weatherInfo(r.id),site=r.official||"",statusUrl=s.url||site;
      const cam=(r.webcams||[]).find(x=>x&&x.url);
      const weatherHtml=w?'<div class="p25-metrics"><div><span>TEMP.</span><b>'+n(w.temperature)+'°C</b></div><div><span>WIND / GUST</span><b>'+n(w.wind)+' / '+n(w.gust)+' km/h</b></div><div><span>PREVIOUS 24H SNOW</span><b>'+n(w.recentSnow,1)+' cm</b></div><div><span>MODEL SNOW DEPTH</span><b>'+(w.depth===null?"—":n(w.depth)+" cm")+'</b></div></div><small class="p25-weather-time">Weather model time: '+esc(fmt(w.updated))+'</small>':'<div class="p25-no-weather">Model weather is not available. Use Refresh to try again.</div>';
      return '<article class="p25-card"><div class="p25-card-top"><span>'+esc(r.prefecture)+' · '+esc(r.area)+'</span><span class="p25-badge p25-'+esc(op.kind)+'">'+esc(op.label)+'</span></div><h3>'+esc(r.name)+'</h3>'+weatherHtml+'<div class="p25-status-block"><strong>Operator status record</strong><p>'+esc(op.explain)+'</p><div class="p25-source-meta"><b>'+esc(s.category)+'</b><span>'+esc(s.label)+'</span><span>'+esc(s.freshness)+(s.date?" · as of "+fmtDate(s.date):"")+'</span></div></div><div class="p25-links">'+(statusUrl?'<a href="'+esc(statusUrl)+'" target="_blank" rel="noopener noreferrer">Open status source ↗</a>':'')+(site?'<a href="'+esc(site)+'" target="_blank" rel="noopener noreferrer">Official website ↗</a>':'')+(cam?'<a href="'+esc(cam.url)+'" target="_blank" rel="noopener noreferrer">Camera source ↗</a>':'')+'<a href="?page=resort&id='+encodeURIComponent(r.id)+'">Resort profile ↗</a></div></article>';
    }).join("")||'<div class="phase25-empty">No resort records match these filters.</div>';
  }
  async function init(){
    if(!$("live-resort-conditions"))return;
    try{
      const pair=await Promise.all([fetch("data/resorts.json"),fetch("data/resort-season.json")]);
      if(pair.some(r=>!r.ok))throw new Error("Required resort data could not be loaded.");
      state.resorts=await pair[0].json();state.seasonal=await pair[1].json();fillFilters();render();await refresh(false);
    }catch(error){$("p25Status").textContent="Conditions monitor setup failed: "+error.message;}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();