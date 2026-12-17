/* Phase 24 — Smart Ski Trip Planner */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const state = { resorts: [], seasons: {}, selected: new Set(), forecast: {}, forecastDate: "", pricing: {} };
  const API = "https://api.open-meteo.com/v1/forecast";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const jstDate = date => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
  const money = value => Number.isFinite(Number(value)) ? "¥"+Number(value).toLocaleString("ja-JP") : "Not listed";
  const fmtDate = value => value ? new Date(value+"T12:00:00+09:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Tokyo"}) : "Not published";
  const sourceDate = value => value ? "Checked "+fmtDate(value) : "No dated update captured";
  function setStatus(message){ if($("p24Status")) $("p24Status").textContent=message; }
  function getSeason(r){ return state.seasons.records?.[r.id] || {}; }
  function currentTicket(r){
    const t=getSeason(r).ticketCounter || {};
    if(t.season==="2026-27" && t.status==="current-season-reference" && typeof t.adult === "number" && Number.isFinite(t.adult)) return {price:t.adult,label:"2026–27 ticket-counter reference",source:t.sourceUrl||"",checked:t.checkedAt||""};
    const p=state.pricing[r.id] || {};
    if(p.season==="2026-27" && typeof p.adultDay === "number" && Number.isFinite(p.adultDay)) return {price:p.adultDay,label:"2026–27 operator rate",source:p.ticketUrl||"",checked:p.reviewedDate||""};
    return null;
  }
  function operationLabel(r,date){
    const s=getSeason(r),stateCode=String(s.operatorState||"not-verified").toLowerCase();
    if(["postponed","suspended","closed"].includes(stateCode)) return {label:stateCode==="postponed"?"Opening postponed":stateCode==="suspended"?"Suspended":"Closed / not operating",kind:"attention",detail:s.statusSummary||"Check the operator before travel."};
    if(["partly-open","partial","partially-open"].includes(stateCode)) return {label:"Partial operation reported",kind:"attention",detail:s.statusSummary||"Check the operator for current terrain availability."};
    if(stateCode==="open"||stateCode==="operating") return {label:"Operator status reported open",kind:"reported",detail:s.statusSummary||"Confirm the current lift and trail list with the operator."};
    if(s.plannedOpeningDate && date < s.plannedOpeningDate) return {label:"Before planned opening",kind:"upcoming",detail:"Published opening: "+fmtDate(s.plannedOpeningDate)+" · schedule is not confirmation of operation."};
    if(s.plannedClosingDate && date > s.plannedClosingDate) return {label:"After planned season",kind:"attention",detail:"Published closing date: "+fmtDate(s.plannedClosingDate)+" · verify any extension."};
    if(s.plannedOpeningDate) return {label:"Schedule published · operation unverified",kind:"unknown",detail:"Planned opening: "+fmtDate(s.plannedOpeningDate)+". "+(s.statusSummary||"Check the operator on the day.")};
    return {label:"Operation not verified",kind:"unknown",detail:s.statusSummary||"No current operator update captured."};
  }
  function features(r){return [...(r.tags||[]),...(r.activities||[]),...(r.knownHighlights||[])].join(" ").toLowerCase();}
  function matchScore(r){
    const level=$("p24Level").value,style=$("p24Style").value,priority=$("p24Priority").value,budget=$("p24Budget").value;
    let score=50,reasons=[];
    if(level!=="any"){if((r.levels||[]).includes(level)){score+=16;reasons.push(level+" terrain recorded");}else{score-=15;reasons.push(level+" terrain not listed");}}
    if(style!=="any"){const text=features(r);const keys=style==="Family"?["family"]:style==="Snowboard"?["snowboard"]:style==="Night skiing"?["night skiing","night"]:style==="Freeride"?["freeride","powder","off-piste"]:["onsen","hot spring"];
      if(keys.some(k=>text.includes(k))){score+=13;reasons.push(style+" feature listed");}else{score-=3;reasons.push(style+" feature not confirmed");}}
    if(priority==="nearby"){if(["Toyama","Ishikawa","Fukui"].includes(r.prefecture)){score+=12;reasons.push("Hokuriku location");}else score-=4;}
    if(priority==="beginner"&&(r.levels||[]).includes("Beginner")){score+=12;reasons.push("Beginner level listed");}
    if(priority==="budget"){const t=currentTicket(r);if(t){score+=Math.max(0,12-(t.price/1000));reasons.push("published ticket reference "+money(t.price));}else reasons.push("ticket price not captured");}
    const t=currentTicket(r);
    if(budget!=="any"&&t&&t.price>Number(budget)){score-=25;reasons.push("above ticket budget");}
    if(budget!=="any"&&!t) reasons.push("price unknown · budget not verified");
    const op=operationLabel(r,$("p24Date").value);
    if(op.kind==="attention")score-=15;
    if(op.kind==="reported")score+=4;
    if(op.kind==="unknown")score-=3;
    const dataCoverage=(r.profileSources||[]).length;
    if(dataCoverage) score+=Math.min(4,dataCoverage);
    return {score:Math.max(0,Math.min(100,Math.round(score))),reasons,operation:op,ticket:t};
  }
  function dateForecast(r){
    const f=state.forecast[r.id];
    if(!f)return null;
    const idx=(f.time||[]).indexOf($("p24Date").value);
    if(idx<0)return null;
    return {snow:Number(f.snowfall_sum?.[idx]||0),precip:Number(f.precipitation_probability_max?.[idx]||0),gust:Number(f.wind_gusts_10m_max?.[idx]||0),high:Number(f.temperature_2m_max?.[idx]||0)};
  }
  async function fetchForecast(){
    const date=$("p24Date").value;
    const today=jstDate(new Date());
    const daysAhead=Math.round((new Date(date+"T12:00:00+09:00")-new Date(today+"T12:00:00+09:00"))/86400000);
    state.forecast={};state.forecastDate=date;
    if(!date||daysAhead<0||daysAhead>6) return {available:false,message:"Selected date is outside the next seven days; weather is not used in the match."};
    const params=new URLSearchParams({latitude:state.resorts.map(r=>r.lat).join(","),longitude:state.resorts.map(r=>r.lng).join(","),timezone:"Asia/Tokyo",forecast_days:"7",daily:"snowfall_sum,precipitation_probability_max,wind_gusts_10m_max,temperature_2m_max"});
    const response=await fetch(API+"?"+params.toString(),{cache:"no-store"});
    if(!response.ok)throw new Error("Forecast service returned HTTP "+response.status);
    const payload=await response.json(),rows=Array.isArray(payload)?payload:[payload];
    rows.forEach((row,i)=>{const r=state.resorts[i];if(r&&row.daily)state.forecast[r.id]=row.daily;});
    return {available:true,message:"Date-specific model forecast loaded for "+Object.keys(state.forecast).length+" resort locations."};
  }
  function filteredRows(){
    const pref=$("p24Prefecture").value,term="";
    const date=$("p24Date").value;
    return state.resorts.filter(r=>(!pref||r.prefecture===pref)&&(!term||(r.name+" "+r.area).toLowerCase().includes(term))).map(r=>{
      const m=matchScore(r),weather=dateForecast(r);
      let score=m.score,why=[...m.reasons];
      if(weather){
        if($("p24Priority").value==="snow"){score+=Math.min(12,weather.snow*1.5);why.push("model snowfall "+weather.snow.toFixed(1)+" cm");}
        else if(weather.snow>=5){score+=3;why.push("forecast snowfall "+weather.snow.toFixed(1)+" cm");}
        if(weather.gust>=65){score-=8;why.push("strong wind gust forecast "+Math.round(weather.gust)+" km/h");}
      }
      return {r:r,score:Math.max(0,Math.min(100,Math.round(score))),why:why,operation:m.operation,ticket:m.ticket,weather:weather};
    }).filter(x=>{const b=$("p24Budget").value;return b==="any"||!x.ticket||x.ticket.price<=Number(b);}).sort((a,b)=>b.score-a.score||a.r.name.localeCompare(b.r.name));
  }
  function renderSummary(rows){
    const withPrice=rows.filter(x=>x.ticket).length,topSnow=[...rows].filter(x=>x.weather).sort((a,b)=>b.weather.snow-a.weather.snow)[0];
    $("p24Summary").innerHTML='<div><span>RESORTS MATCHED</span><b>'+rows.length+'</b></div><div><span>2026–27 TICKET REFERENCES</span><b>'+withPrice+'</b></div><div><span>TOP MODEL SNOWFALL</span><b>'+(topSnow?topSnow.weather.snow.toFixed(1)+" cm":"—")+'</b></div><div><span>SELECTED DATE</span><b>'+esc(fmtDate($("p24Date").value))+'</b></div>';
  }
  function renderRows(){
    const rows=filteredRows();renderSummary(rows);
    $("p24Results").innerHTML=rows.slice(0,18).map(x=>{
      const selected=state.selected.has(x.r.id),ticket=x.ticket,op=x.operation,weather=x.weather;
      const origin=$("p24Origin").value.trim();
      const dest=x.r.name+", "+x.r.area+", "+x.r.prefecture+", Japan";
      const route="https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(dest)+(origin?"&origin="+encodeURIComponent(origin):"")+"&travelmode=driving";
      const official=x.r.official||"#",statusSource=getSeason(x.r).statusSourceUrl||official;
      const statusDate=getSeason(x.r).statusAsOf;
      const weatherHtml=weather?'<div><span>MODEL SNOWFALL</span><b>'+weather.snow.toFixed(1)+' cm</b></div><div><span>MAX GUST</span><b>'+Math.round(weather.gust)+' km/h</b></div><div><span>PRECIP. CHANCE</span><b>'+Math.round(weather.precip)+'%</b></div><div><span>MAX TEMP.</span><b>'+weather.high.toFixed(0)+'°C</b></div>':'<div class="p24-no-forecast">No date-specific forecast available for this selected date.</div>';
      return '<article class="phase24-card"><div class="p24-card-head"><span>'+esc(x.r.prefecture)+' · '+esc(x.r.area)+'</span><b class="p24-score">'+x.score+' / 100 match</b></div><h3>'+esc(x.r.name)+'</h3><div class="p24-state p24-'+esc(op.kind)+'">'+esc(op.label)+'</div><p class="p24-card-detail">'+esc(op.detail)+'</p><div class="p24-weather-grid">'+weatherHtml+'</div><div class="p24-ticket"><span>ADULT TICKET</span><b>'+(ticket?money(ticket.price):"Not listed")+'</b><small>'+(ticket?esc(ticket.label+" · "+sourceDate(ticket.checked)):"No current-season price reference captured")+'</small></div><p class="p24-reasons">'+esc(x.why.slice(0,3).join(" · ")||"General directory match")+'</p><div class="p24-links"><button type="button" class="button button-outline" data-p24-select="'+esc(x.r.id)+'">'+(selected?"Remove from compare":"Add to compare")+'</button><a href="'+esc(route)+'" target="_blank" rel="noopener noreferrer">Driving route ↗</a><a href="'+esc(statusSource)+'" target="_blank" rel="noopener noreferrer">Resort status source ↗</a><a href="'+esc(official)+'" target="_blank" rel="noopener noreferrer">Official site ↗</a></div>'+(statusDate?'<small class="p24-source-date">Status snapshot as of '+esc(fmtDate(statusDate))+'</small>':'<small class="p24-source-date">No dated operator update captured · verify directly</small>')+'</article>';
    }).join("")||'<div class="phase24-empty">No resorts match these filters. Relax the ticket budget or choose another prefecture.</div>';
    $("p24Results").querySelectorAll("[data-p24-select]").forEach(b=>b.addEventListener("click",()=>toggleSelected(b.dataset.p24Select)));
    $("p24CompareButton").textContent="Compare selected ("+state.selected.size+"/5)";
    renderCompare();
  }
  function toggleSelected(id){
    if(state.selected.has(id))state.selected.delete(id);
    else if(state.selected.size<5)state.selected.add(id);
    else {setStatus("The comparison supports up to five resorts. Remove one before adding another.");return;}
    renderRows();
  }
  function renderCompare(){
    const selected=state.resorts.filter(r=>state.selected.has(r.id));
    if(selected.length<2){$("p24CompareTable").innerHTML='<div class="phase24-empty">Select at least two resorts to build a comparison.</div>';return;}
    const row=(label,values)=>'<tr><th>'+esc(label)+'</th>'+values.map(v=>'<td>'+v+'</td>').join("")+'</tr>';
    const cells=fn=>selected.map(r=>fn(r));
    const header='<div class="p24-table-wrap"><table><thead><tr><th>Comparison</th>'+selected.map(r=>'<th>'+esc(r.name)+'</th>').join("")+'</tr></thead><tbody>'+
      row("Prefecture",cells(r=>esc(r.prefecture)))+
      row("Riding levels",cells(r=>esc((r.levels||[]).join(", ")||"Not listed")))+
      row("Season status",cells(r=>esc(operationLabel(r,$("p24Date").value).label)))+
      row("Adult ticket",cells(r=>{const t=currentTicket(r);return t?money(t.price):"Not listed";}))+
      row("Model snowfall",cells(r=>{const w=dateForecast(r);return w?w.snow.toFixed(1)+" cm":"—";}))+
      row("Max wind gust",cells(r=>{const w=dateForecast(r);return w?Math.round(w.gust)+" km/h":"—";}))+
      row("Model precipitation chance",cells(r=>{const w=dateForecast(r);return w?Math.round(w.precip)+"%":"—";}))+
      row("Official report",cells(r=>'<a href="'+esc(getSeason(r).statusSourceUrl||r.official||"#")+'" target="_blank" rel="noopener">Open source ↗</a>'))+
      '</tbody></table></div>';
    $("p24CompareTable").innerHTML=header;
  }
  async function run(){
    if(!state.resorts.length){setStatus("Loading the resort directory…");return;}
    $("p24Refresh").disabled=true;setStatus("Matching resort features and requesting the date-specific forecast…");
    try{
      const forecast=await fetchForecast();
      renderRows();
      setStatus(forecast.message+" Match scores are preference matches, not quality or safety ratings.");
    }catch(error){
      renderRows();
      setStatus("Forecast could not be refreshed ("+error.message+"). Resort matching and source links remain available; no forecast score was applied.");
    }finally{$("p24Refresh").disabled=false;}
  }
  async function init(){
    if(!$("smart-trip-planner"))return;
    const controls=["p24Date","p24Level","p24Style","p24Prefecture","p24Budget","p24Priority"];
    controls.forEach(id=>$(id).addEventListener(id==="p24Date"?"change":"change",run));
    $("p24Refresh").addEventListener("click",run);
    $("p24CompareButton").addEventListener("click",renderCompare);
    $("p24Date").min=jstDate(new Date());
    const future=new Date();future.setDate(future.getDate()+1);$("p24Date").value=jstDate(future);
    try{
      const responses=await Promise.all([fetch("data/resorts.json"),fetch("data/resort-season.json"),fetch("data/resort-pricing.json")]);
      if(responses.some(r=>!r.ok))throw new Error("A required resort dataset could not be loaded.");
      state.resorts=await responses[0].json();state.seasons=await responses[1].json();state.pricing=await responses[2].json();
      [...new Set(state.resorts.map(r=>r.prefecture).filter(Boolean))].sort().forEach(p=>{const o=document.createElement("option");o.value=p;o.textContent=p;$("p24Prefecture").append(o);});
      await run();
    }catch(error){setStatus("Planner could not load: "+error.message);}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();