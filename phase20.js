/* Central Japan Snow Guide — Phase 20.0 regional live winter conditions */
(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const CACHE_KEY = "cjsnow-phase20-weather-v1";
  const CACHE_TTL = 20 * 60 * 1000;
  let resorts = [];
  let rows = [];
  let lastUpdated = null;
  let loading = false;

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const num = (value, digits=0) => Number.isFinite(Number(value)) ? Number(value).toFixed(digits) : "—";
  const fmtTime = (value) => value ? new Date(value).toLocaleString("ja-JP",{timeZone:"Asia/Tokyo",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})+" JST" : "Time unavailable";

  function cacheRead(){
    try{
      const value=JSON.parse(sessionStorage.getItem(CACHE_KEY)||"null");
      if(value && Date.now()-value.savedAt<CACHE_TTL && Array.isArray(value.rows)) return value;
    }catch(_){}
    return null;
  }
  function cacheWrite(){
    try{sessionStorage.setItem(CACHE_KEY,JSON.stringify({savedAt:Date.now(),rows,lastUpdated}));}catch(_){}
  }
  function populateFilters(){
    const select=$("#phase20Prefecture");
    [...new Set(resorts.map(r=>r.prefecture).filter(Boolean))].sort().forEach(pref=>{
      const option=document.createElement("option");option.value=pref;option.textContent=pref;select.append(option);
    });
    ["phase20Search","phase20Prefecture","phase20Sort"].forEach(id=>{
      $("#"+id).addEventListener(id==="phase20Search"?"input":"change",render);
    });
    $("#phase20Refresh").addEventListener("click",()=>load(true));
  }
  function buildRows(payload){
    const list=Array.isArray(payload)?payload:[payload];
    return resorts.map((r,index)=>{
      const d=list[index]||{};
      const current=d.current||{},hourly=d.hourly||{};
      const times=hourly.time||[],snow=hourly.snowfall||[];
      const now=String(current.time||"");
      let pivot=times.findIndex(t=>t>=now);
      if(pivot<0)pivot=0;
      const recent=snow.slice(Math.max(0,pivot-24),pivot).reduce((sum,v)=>sum+(Number(v)||0),0);
      const next=snow.slice(pivot,pivot+24).reduce((sum,v)=>sum+(Number(v)||0),0);
      const depthIndex=Math.min(pivot,Math.max(0,(hourly.snow_depth||[]).length-1));
      const depth=hourly.snow_depth?.[depthIndex];
      return {
        id:r.id,name:r.name,prefecture:r.prefecture,area:r.area||"",
        official:r.conditionPageUrl||r.official||"",
        temperature:Number.isFinite(current.temperature_2m)?current.temperature_2m:null,
        feels:Number.isFinite(current.apparent_temperature)?current.apparent_temperature:null,
        wind:Number.isFinite(current.wind_speed_10m)?current.wind_speed_10m:null,
        gust:Number.isFinite(current.wind_gusts_10m)?current.wind_gusts_10m:null,
        weatherCode:current.weather_code,
        snowDepth:Number.isFinite(depth)?depth*100:null,
        recentSnow:recent,nextSnow:next,
        updated:current.time||null
      };
    });
  }
  async function load(force=false){
    if(loading)return;
    const cached=!force?cacheRead():null;
    if(cached){rows=cached.rows;lastUpdated=cached.lastUpdated;render();$("#phase20Status").textContent="Showing cached regional model data · refreshed "+fmtTime(lastUpdated)+". Select Refresh to request a new update.";return;}
    loading=true;$("#phase20Refresh").disabled=true;
    $("#phase20Status").textContent="Requesting current model conditions for "+resorts.length+" resorts…";
    try{
      const lat=resorts.map(r=>Number(r.lat)),lon=resorts.map(r=>Number(r.lng));
      if(lat.some(v=>!Number.isFinite(v))||lon.some(v=>!Number.isFinite(v)))throw new Error("One or more resort coordinates are missing.");
      const params=new URLSearchParams({
        latitude:lat.join(","),longitude:lon.join(","),timezone:"Asia/Tokyo",
        forecast_days:"2",past_days:"1",
        current:"temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m",
        hourly:"snowfall,snow_depth"
      });
      const response=await fetch("https://api.open-meteo.com/v1/forecast?"+params.toString(),{cache:"no-store"});
      if(!response.ok)throw new Error("Weather service returned HTTP "+response.status);
      const payload=await response.json();
      rows=buildRows(payload);
      lastUpdated=rows.map(r=>r.updated).filter(Boolean).sort().at(-1)||new Date().toISOString();
      cacheWrite();render();
      $("#phase20Status").textContent="Updated "+fmtTime(lastUpdated)+" · "+rows.length+" resort locations · Open-Meteo model data.";
    }catch(error){
      const stale=cacheRead();
      if(stale){rows=stale.rows;lastUpdated=stale.lastUpdated;render();$("#phase20Status").textContent="Refresh failed ("+error.message+"). Showing cached data from "+fmtTime(lastUpdated)+".";}
      else{$("#phase20Status").textContent="Could not load regional weather: "+error.message+". Check your connection and try again.";}
    }finally{loading=false;$("#phase20Refresh").disabled=false;}
  }
  function render(){
    const q=$("#phase20Search").value.trim().toLowerCase(),pref=$("#phase20Prefecture").value,sort=$("#phase20Sort").value;
    let filtered=rows.filter(r=>(!pref||r.prefecture===pref)&&(!q||(r.name+" "+r.area+" "+r.prefecture).toLowerCase().includes(q)));
    filtered.sort((a,b)=>{
      if(sort==="snow")return b.nextSnow-a.nextSnow;
      if(sort==="recent")return b.recentSnow-a.recentSnow;
      if(sort==="temperature")return (a.temperature??999)-(b.temperature??999);
      if(sort==="wind")return (b.wind??-1)-(a.wind??-1);
      return a.name.localeCompare(b.name);
    });
    const valid=rows.filter(r=>r.temperature!==null);
    const avg=valid.length?valid.reduce((s,r)=>s+r.temperature,0)/valid.length:null;
    const best=[...rows].sort((a,b)=>b.nextSnow-a.nextSnow)[0];
    $("#phase20Summary").innerHTML=[
      ["RESORTS WITH WEATHER DATA",valid.length+" / "+resorts.length],
      ["AVERAGE MODEL TEMPERATURE",avg===null?"—":num(avg,1)+"°C"],
      ["TOP NEXT-24H SNOWFALL",best?num(best.nextSnow,1)+" cm":"—"],
      ["MODEL UPDATE",lastUpdated?fmtTime(lastUpdated):"Pending"]
    ].map(([label,value])=>'<div class="phase20-summary-item"><span>'+esc(label)+'</span><b>'+esc(value)+'</b></div>').join("");
    $("#phase20Grid").innerHTML=filtered.map(r=>{
      const code=Number(r.weatherCode);
      const weather=code===0?"Clear":([1,2,3].includes(code)?"Cloudy":([45,48].includes(code)?"Fog":([71,73,75,77,85,86].includes(code)?"Snow":([95,96,99].includes(code)?"Thunderstorm":"Mixed conditions"))));
      return '<article class="phase20-card"><div class="phase20-card-head"><span>'+esc(r.prefecture)+' · '+esc(r.area)+'</span><span>MODEL WEATHER</span></div><h3>'+esc(r.name)+'</h3><div class="phase20-weather">'+
        '<div class="phase20-metric"><span>TEMPERATURE · '+weather+'</span><b>'+num(r.temperature)+'°C</b></div>'+
        '<div class="phase20-metric"><span>WIND / GUST</span><b>'+num(r.wind)+' / '+num(r.gust)+' km/h</b></div>'+
        '<div class="phase20-metric"><span>PREVIOUS 24H SNOW</span><b>'+num(r.recentSnow,1)+' cm</b></div>'+
        '<div class="phase20-metric"><span>NEXT 24H SNOW</span><b>'+num(r.nextSnow,1)+' cm</b></div>'+
        '<div class="phase20-metric"><span>MODEL SNOW DEPTH</span><b>'+(r.snowDepth===null?"—":num(r.snowDepth)+" cm")+'</b></div>'+
        '<div class="phase20-metric"><span>FEELS LIKE</span><b>'+num(r.feels)+'°C</b></div></div>'+
        '<div class="phase20-meta"><span>Updated '+esc(fmtTime(r.updated))+'</span><span>Coordinate model</span></div>'+
        '<div class="phase20-actions"><span class="phase20-lift-note">LIFT STATUS NOT VERIFIED</span>'+(r.official?'<a href="'+esc(r.official)+'" target="_blank" rel="noopener noreferrer">Official resort report ↗</a>':'<span>Official report unavailable</span>')+'</div></article>';
    }).join("")||'<div class="phase20-empty">No resorts match this filter.</div>';
  }
  async function init(){
    const section=$("#live-conditions");if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
    try{
      const response=await fetch("data/resorts.json");if(!response.ok)throw new Error("Could not load resort directory");
      resorts=await response.json();
      populateFilters();
      await load(false);
    }catch(error){$("#phase20Status").textContent="Dashboard setup failed: "+error.message;}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
