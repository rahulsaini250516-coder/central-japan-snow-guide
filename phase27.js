/* Phase 27 — browser-local snow and wind alert watches */
(() => {
  "use strict";
  const $=id=>document.getElementById(id),WATCH_KEY="cjsnow-phase27-watches-v1",NOTICE_KEY="cjsnow-phase27-notices-v1";
  const API="https://api.open-meteo.com/v1/forecast",MAX_WATCHES=10,REFRESH_MS=30*60*1000;
  const state={resorts:[],watches:[],forecast:{},updated:null,busy:false,timer:null,lastAlerts:[]};
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const number=(v,d=1)=>v!==null&&v!==undefined&&v!==""&&Number.isFinite(Number(v))?Number(v).toFixed(d):"—";
  const fmt=t=>t?new Date(t).toLocaleString("en-GB",{timeZone:"Asia/Tokyo",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" JST":"Time unavailable";
  const todayJst=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  function read(key,fallback){try{const v=JSON.parse(localStorage.getItem(key)||"null");return v??fallback;}catch(_){return fallback;}}
  function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(_){return false;}}
  function setStatus(text){$("p27Status").textContent=text;}
  function selectedResort(){return state.resorts.find(r=>r.id===$("p27Resort").value);}
  function addWatch(){
    const r=selectedResort();if(!r)return;
    if(state.watches.some(w=>w.id===r.id)){setStatus(r.name+" is already on your watchlist.");return;}
    if(state.watches.length>=MAX_WATCHES){setStatus("The local watchlist limit is "+MAX_WATCHES+". Remove a watch before adding another.");return;}
    state.watches.push({id:r.id,snow:Number($("p27SnowThreshold").value),wind:Number($("p27WindThreshold").value),horizon:Number($("p27Horizon").value)});
    saveWatches();render();refresh(true);
  }
  function saveWatches(){if(!write(WATCH_KEY,state.watches))setStatus("Browser storage is unavailable; changes may not persist after closing this page.");}
  function removeWatch(id){state.watches=state.watches.filter(w=>w.id!==id);saveWatches();render();}
  function pivotFor(row){
    const times=row.hourly?.time||[],now=row.current?.time||"";
    let idx=times.findIndex(t=>t>=now);return idx<0?0:idx;
  }
  function metricsFor(id,horizon){
    const d=state.forecast[id];if(!d)return null;
    const p=pivotFor(d),snow=d.hourly?.snowfall||[],gusts=d.hourly?.wind_gusts_10m||[];
    let total=0,maxGust=null;
    for(let i=p;i<Math.min(p+horizon,snow.length);i++)total+=Number(snow[i])||0;
    for(let i=p;i<Math.min(p+24,gusts.length);i++){
      const v=gusts[i];if(v!==null&&v!==undefined&&Number.isFinite(Number(v)))maxGust=maxGust===null?Number(v):Math.max(maxGust,Number(v));
    }
    return {snow:total,gust:maxGust,updated:d.current?.time||null};
  }
  function alertsForWatch(w){
    const r=state.resorts.find(x=>x.id===w.id),m=metricsFor(w.id,w.horizon);if(!r||!m)return [];
    const found=[];
    if(m.snow>=w.snow)found.push({id:w.id,type:"snow",title:"Snowfall threshold reached",value:m.snow.toFixed(1)+" cm",detail:"Next "+w.horizon+" hours · threshold "+w.snow+" cm",resort:r,updated:m.updated});
    if(m.gust!==null&&m.gust>=w.wind)found.push({id:w.id,type:"wind",title:"Strong wind gust forecast",value:Math.round(m.gust)+" km/h",detail:"Peak gust in next 24 hours · watch threshold "+w.wind+" km/h",resort:r,updated:m.updated});
    return found;
  }
  function notify(alert){
    if(!("Notification" in window)||Notification.permission!=="granted")return;
    const key=NOTICE_KEY,history=read(key,{}),stamp=todayJst(),dedupe=alert.id+":"+alert.type+":"+stamp;
    if(history[dedupe])return;
    try{
      const note=new Notification("Central Japan Snow Guide · "+alert.resort.name,{body:alert.title+": "+alert.value+". "+alert.detail,tag:dedupe});
      note.onclick=()=>{window.focus();note.close();};
      history[dedupe]=Date.now();
      const entries=Object.entries(history).sort((a,b)=>b[1]-a[1]).slice(0,80);
      write(key,Object.fromEntries(entries));
    }catch(error){setStatus("Browser notification could not be shown: "+error.message);}
  }
  function render(){
    $("p27WatchCount").textContent=state.watches.length+" / "+MAX_WATCHES+" watches";
    $("p27Watchlist").innerHTML=state.watches.map(w=>{
      const r=state.resorts.find(x=>x.id===w.id);if(!r)return "";
      const m=metricsFor(w.id,w.horizon);
      return '<article class="p27-watch-card"><div class="p27-watch-head"><div><span>'+esc(r.prefecture)+' · '+esc(r.area)+'</span><h4>'+esc(r.name)+'</h4></div><button type="button" data-p27-remove="'+esc(w.id)+'" aria-label="Remove '+esc(r.name)+' from watchlist">Remove ×</button></div><div class="p27-watch-metrics"><div><span>NEXT '+w.horizon+'H SNOW</span><b>'+(m?number(m.snow,1)+" cm":"—")+'</b><small>Alert at '+w.snow+' cm</small></div><div><span>PEAK GUST · 24H</span><b>'+(m&&m.gust!==null?Math.round(m.gust)+" km/h":"—")+'</b><small>Alert at '+w.wind+' km/h</small></div></div><small class="p27-watch-updated">'+(m?"Model time "+esc(fmt(m.updated)):"Awaiting forecast refresh")+'</small></article>';
    }).join("")||'<div class="phase27-empty">No watches yet. Choose a resort and thresholds above.</div>';
    $("p27Watchlist").querySelectorAll("[data-p27-remove]").forEach(b=>b.addEventListener("click",()=>removeWatch(b.dataset.p27Remove)));
    const alerts=state.watches.flatMap(alertsForWatch);
    state.lastAlerts=alerts;
    $("p27AlertCount").textContent=alerts.length+" alerts";
    $("p27Alerts").innerHTML=alerts.map(a=>'<article class="p27-alert-card p27-alert-'+a.type+'"><div><span>'+esc(a.resort.prefecture)+' · '+esc(a.resort.area)+'</span><h4>'+esc(a.resort.name)+'</h4><b>'+esc(a.title)+'</b><p>'+esc(a.detail)+'</p></div><strong>'+esc(a.value)+'</strong></article>').join("")||'<div class="phase27-empty">No watched thresholds are currently met. This is not a resort-operation or safety clearance.</div>';
    const metrics=state.watches.map(w=>metricsFor(w.id,w.horizon)).filter(Boolean);
    $("p27Summary").innerHTML='<div><span>ACTIVE RESORT WATCHES</span><b>'+state.watches.length+'</b></div><div><span>THRESHOLDS MET</span><b>'+alerts.length+'</b></div><div><span>FORECASTS LOADED</span><b>'+metrics.length+'</b></div><div><span>LAST REFRESH</span><b>'+esc(state.updated?fmt(state.updated):"Pending")+'</b></div>';
  }
  async function refresh(force){
    if(state.busy)return;
    if(!state.watches.length){render();setStatus("Add at least one resort to begin checking forecasts.");return;}
    if(document.visibilityState!=="visible"){setStatus("Forecast refresh will resume when this tab is visible.");return;}
    state.busy=true;$("p27Refresh").disabled=true;setStatus("Checking snowfall and wind forecasts for "+state.watches.length+" watched resorts…");
    try{
      const resorts=state.watches.map(w=>state.resorts.find(r=>r.id===w.id)).filter(Boolean);
      const params=new URLSearchParams({latitude:resorts.map(r=>r.lat).join(","),longitude:resorts.map(r=>r.lng).join(","),timezone:"Asia/Tokyo",forecast_days:"3",current:"temperature_2m,wind_gusts_10m",hourly:"snowfall,wind_gusts_10m"});
      const response=await fetch(API+"?"+params.toString(),{cache:"no-store"});if(!response.ok)throw new Error("Forecast service HTTP "+response.status);
      const payload=await response.json(),rows=Array.isArray(payload)?payload:[payload];
      rows.forEach((row,i)=>{if(resorts[i])state.forecast[resorts[i].id]=row;});
      state.updated=new Date().toISOString();render();
      state.lastAlerts.forEach(notify);
      setStatus("Checked "+resorts.length+" watched resorts at "+fmt(state.updated)+". Next automatic check in 30 minutes while this page remains visible.");
    }catch(error){render();setStatus("Forecast refresh failed: "+error.message+". Try again when the connection is available.");}
    finally{state.busy=false;$("p27Refresh").disabled=false;}
  }
  async function enableNotifications(){
    const root=$("p27Permission");
    if(!("Notification" in window)){root.textContent="This browser does not support notification API. In-page alerts still work.";return;}
    if(!window.isSecureContext){root.textContent="Browser notifications require a secure HTTPS context. In-page alerts still work.";return;}
    try{
      const permission=await Notification.requestPermission();
      root.textContent=permission==="granted"?"Notifications enabled for this browser.":"Notification permission: "+permission+". In-page alerts remain available.";
      if(permission==="granted")state.lastAlerts.forEach(notify);
    }catch(error){root.textContent="Could not request notification permission: "+error.message;}
  }
  function startPolling(){
    if(state.timer)clearInterval(state.timer);
    state.timer=setInterval(()=>{if(document.visibilityState==="visible")refresh(false);},REFRESH_MS);
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&state.watches.length)refresh(false);});
  }
  async function init(){
    const section=$("snow-alerts");if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
    $("p27Add").addEventListener("click",addWatch);
    $("p27Refresh").addEventListener("click",()=>refresh(true));
    $("p27Enable").addEventListener("click",enableNotifications);
    try{
      const response=await fetch("data/resorts.json");if(!response.ok)throw new Error("Resort dataset could not be loaded.");
      state.resorts=await response.json();
      state.resorts.forEach(r=>{const o=document.createElement("option");o.value=r.id;o.textContent=r.name+" — "+r.prefecture;$("p27Resort").append(o);});
      state.watches=read(WATCH_KEY,[]).filter(w=>w&&state.resorts.some(r=>r.id===w.id)&&Number.isFinite(w.snow)&&Number.isFinite(w.wind)&&[24,48].includes(w.horizon)).slice(0,MAX_WATCHES);
      render();startPolling();
      if(state.watches.length)await refresh(false);else setStatus("Add a resort to begin. Watches are stored only in this browser.");
    }catch(error){setStatus("Snow alerts could not start: "+error.message);}
    if("Notification" in window)$("p27Permission").textContent="Notification permission: "+Notification.permission+".";
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();