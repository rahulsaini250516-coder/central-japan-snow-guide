/* Phase 54 — YUKITERRA LIVE intelligence centre */
(() => {
  "use strict";
  const params=new URLSearchParams(window.location.search);
  if(params.get("page")!=="live-intelligence")return;
  const $=id=>document.getElementById(id);
  const API="/api/live/";
  const state={resorts:[],jma:[],snow:[],operations:[],news:[],events:[],checkedAt:null,busy:false,failures:[]};
  const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmt=value=>{if(!value)return "Time unavailable";const date=new Date(value);return Number.isNaN(date.getTime())?"Time unavailable":date.toLocaleString("en-GB",{timeZone:"Asia/Tokyo",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})+" JST";};
  const PREFECTURE_JA={Toyama:"富山県",Niigata:"新潟県",Nagano:"長野県",Gunma:"群馬県",Yamanashi:"山梨県",Gifu:"岐阜県",Fukui:"福井県",Ishikawa:"石川県",Shizuoka:"静岡県",Aichi:"愛知県",Tokyo:"東京都",Kanagawa:"神奈川県"};
  const includesRegion=(value,pref)=>String(value||"").includes(pref)||(PREFECTURE_JA[pref]?String(value||"").includes(PREFECTURE_JA[pref]):false);
  const prefMatch=(item,pref)=>!pref||[...(item.prefectures||[]),item.prefecture||"",item.region||"",item.area||"",item.title||"",item.name||""].some(value=>includesRegion(value,pref));
  const currentPref=()=>$("y54Prefecture")?.value||"";
  const currentCategory=()=>$("y54FeedFilter")?.value||"all";
  const fmtNumber=(value,digits=1)=>Number.isFinite(Number(value))?Number(value).toFixed(digits):"—";
  const setText=(id,value)=>{const node=$(id);if(node)node.textContent=String(value??"");};
  const statusLine=message=>setText("y54FeedStatus",message);

  async function requestJson(url,timeoutMs=18000){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeoutMs);
    try{
      const response=await fetch(url,{cache:"no-store",headers:{Accept:"application/json"},signal:controller.signal});
      if(!response.ok)throw new Error("HTTP "+response.status);
      return await response.json();
    }finally{clearTimeout(timer);}
  }
  async function loadResortDirectory(){
    if(state.resorts.length)return state.resorts;
    const response=await fetch("./data/resorts.json",{cache:"no-cache"});
    if(!response.ok)throw new Error("Resort directory HTTP "+response.status);
    const rows=await response.json();
    if(!Array.isArray(rows))throw new Error("Resort directory has an invalid format");
    state.resorts=rows.filter(row=>Number.isFinite(Number(row.lat))&&Number.isFinite(Number(row.lng)));
    const select=$("y54Prefecture");
    [...new Set(state.resorts.map(row=>row.prefecture).filter(Boolean))].sort().forEach(pref=>{
      const option=document.createElement("option");option.value=pref;option.textContent=pref;select.append(option);
    });
    return state.resorts;
  }
  function normaliseJma(data){
    state.jma=Array.isArray(data?.items)?data.items.map(item=>({
      ...item,
      prefectures:Array.isArray(item.prefectures)?item.prefectures:[],
      warningKinds:Array.isArray(item.warningKinds)?item.warningKinds:[]
    })):[];
  }
  async function loadJma(){
    const data=await requestJson(API+"jma");
    if(data.status!=="connected")throw new Error(data.error||"JMA feed is currently unavailable");
    normaliseJma(data);
    return data;
  }
  async function loadNews(){
    const data=await requestJson(API+"news");
    if(data.status==="unavailable")throw new Error(data.error||"News feed is unavailable");
    state.news=Array.isArray(data.items)?data.items:[];
    return data;
  }
  async function loadEvents(){
    const data=await requestJson(API+"events");
    if(data.status==="unavailable")throw new Error(data.error||"Event feed is unavailable");
    state.events=Array.isArray(data.items)?data.items:[];
    return data;
  }
  async function loadOperations(){
    const response=await fetch("./data/resort-operations.json",{cache:"no-cache"});
    if(!response.ok)throw new Error("Resort operations JSON HTTP "+response.status);
    const data=await response.json();
    state.operations=(Array.isArray(data.snapshots)?data.snapshots:[]).map(item=>{
      const resort=state.resorts.find(row=>row.id===item.id);
      return {...item,prefecture:item.prefecture||resort?.prefecture||"",area:item.area||resort?.area||""};
    });
    return data;
  }
  async function loadSnow(){
    if(!state.resorts.length)await loadResortDirectory();
    const rows=state.resorts;
    const params=new URLSearchParams({
      latitude:rows.map(row=>Number(row.lat)).join(","),
      longitude:rows.map(row=>Number(row.lng)).join(","),
      timezone:"Asia/Tokyo",forecast_days:"3",
      current:"temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m",
      hourly:"snowfall,wind_gusts_10m"
    });
    const response=await fetch("https://api.open-meteo.com/v1/forecast?"+params.toString(),{cache:"no-store"});
    if(!response.ok)throw new Error("Open-Meteo HTTP "+response.status);
    const payload=await response.json();
    const forecasts=Array.isArray(payload)?payload:[payload];
    state.snow=rows.map((resort,index)=>{
      const data=forecasts[index]||{},hourly=data.hourly||{},current=data.current||{};
      const times=hourly.time||[],snow=hourly.snowfall||[];
      const pivot=Math.max(0,times.findIndex(time=>time>=String(current.time||"")));
      const sum=(start,count)=>snow.slice(start,Math.min(start+count,snow.length)).reduce((total,value)=>total+(Number(value)||0),0);
      const next24=sum(pivot,24),next48=sum(pivot,48);
      const peakGust=(hourly.wind_gusts_10m||[]).slice(pivot,pivot+24).reduce((peak,value)=>Number.isFinite(Number(value))?Math.max(peak,Number(value)):(peak??0),null);
      return {
        id:resort.id,name:resort.name,prefecture:resort.prefecture,area:resort.area||"",
        next24,next48,temperature:Number.isFinite(Number(current.temperature_2m))?Number(current.temperature_2m):null,
        wind:Number.isFinite(Number(current.wind_speed_10m))?Number(current.wind_speed_10m):null,
        gust:peakGust,updated:current.time||null,official:resort.official||""
      };
    }).filter(row=>row.updated);
    return {count:state.snow.length,updatedAt:state.snow.map(row=>row.updated).sort().at(-1)||null};
  }
  function fillCategoryVisibility(){
    const category=currentCategory();
    document.querySelectorAll("#live-intelligence [data-y54-category]").forEach(node=>{
      node.hidden=category!=="all"&&node.dataset.y54Category!==category;
    });
  }
  function renderJma(){
    const pref=currentPref();
    const rows=state.jma.filter(item=>prefMatch(item,pref)).slice(0,12);
    setText("y54JmaCount",rows.length);
    $("y54JmaItems").innerHTML=rows.length?rows.map(item=>{
      const severity=item.severity||"bulletin";
      const tag=severity==="emergency"?"EMERGENCY WARNING":severity==="warning"?"WARNING":severity==="advisory"?"ADVISORY":"BULLETIN";
      const locations=[...(item.prefectures||[]),...(item.areas||[])].filter(Boolean).slice(0,5).join(" · ")||"Area details in original JMA bulletin";
      const kinds=(item.warningKinds||[]).join(" / ")||item.title;
      const summary=item.summary||"Open the original JMA bulletin for the full warning details and affected areas.";
      return '<article class="y54-alert-item" data-severity="'+esc(severity)+'"><i class="y54-alert-mark"></i><div class="y54-alert-main"><div class="y54-alert-meta"><span>'+esc(fmt(item.publishedAt||item.updatedAt))+'</span><span>'+esc(locations)+'</span></div><h3>'+esc(kinds)+'</h3><p>'+esc(summary)+'</p></div><span class="y54-alert-level">'+tag+'</span></article>';
    }).join(""):'<div class="y54-empty">No matching winter bulletin was found in the recent high-frequency feed window for this filter. This is not an all-clear. <a href="https://www.jma.go.jp/bosai/warning/" target="_blank" rel="noopener noreferrer">Check JMA current warnings ↗</a></div>';
  }
  function renderSnow(){
    const pref=currentPref();
    const rows=state.snow.filter(row=>prefMatch(row,pref)).sort((a,b)=>b.next24-a.next24).slice(0,8);
    const thresholdRows=rows.filter(row=>row.next24>=10);
    setText("y54SnowCount",thresholdRows.length);
    $("y54SnowItems").innerHTML=rows.length?rows.map(row=>{
      const level=row.next24>=20?"significant":row.next24>=10?"watch":"outlook";
      const label=level==="significant"?"20 CM+ · SIGNIFICANT":level==="watch"?"10 CM+ · WATCH":"SNOW OUTLOOK";
      const width=Math.max(4,Math.min(100,row.next24/30*100));
      return '<article class="y54-snow-item" data-level="'+level+'"><div class="y54-snow-main"><b>'+esc(row.name)+'</b><small>'+esc(row.prefecture)+' · '+esc(row.area)+' · '+label+'</small><small>Forecast time '+esc(fmt(row.updated))+'</small></div><div class="y54-snow-value"><b>'+fmtNumber(row.next24)+'</b><small>cm / next 24h</small></div><div class="y54-snow-bar"><i style="width:'+width+'%"></i></div>'+(row.official?'<a href="'+esc(row.official)+'" target="_blank" rel="noopener noreferrer">Check resort operator ↗</a>':'')+'</article>';
    }).join(""):'<div class="y54-empty">Snowfall forecast data is not available for the selected region right now.</div>';
  }
  function renderOperations(){
    const pref=currentPref();
    const latest=state.operations.filter(row=>!pref||row.prefecture===pref)
      .sort((a,b)=>Date.parse(b.asOf||0)-Date.parse(a.asOf||0)).slice(0,8);
    setText("y54OpsCount",latest.length);
    $("y54OpsItems").innerHTML=latest.length?latest.map(item=>{
      const stateLabel=String(item.state||"unknown").replace(/-/g," ");
      const lifts=Array.isArray(item.lifts)?item.lifts.length:0;
      const snow=item.snowDepthCm!==null&&item.snowDepthCm!==undefined?Number(item.snowDepthCm)+" cm snow-depth snapshot":"No snow-depth figure stored";
      return '<article class="y54-ops-item"><div><h3>'+esc(item.name)+'</h3><p>'+esc(item.prefecture||"Japan")+' · '+esc(snow)+' · '+lifts+' lift entries</p><p>Snapshot '+esc(fmt(item.asOf))+' · '+esc(item.sourceName||"Source not named")+'</p></div><span class="y54-ops-state" data-state="'+esc(stateLabel)+'">'+esc(stateLabel)+'</span>'+(item.sourceUrl?'<a href="'+esc(item.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Open original source ↗</a>':'')+'</article>';
    }).join(""):'<div class="y54-empty">No dated operations snapshot is stored for this region. Check each resort operator report.</div>';
  }
  function renderStories(targetId,items){
    const pref=currentPref();
    const rows=items.filter(item=>!pref||includesRegion(item.title,pref)||includesRegion(item.summary,pref)).slice(0,8);
    $(targetId).innerHTML=rows.length?rows.map(item=>{
      const source=item.sourceName||"Publisher not identified";
      return '<a class="y54-story-item" href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer"><div class="y54-story-meta"><span>'+esc(source)+'</span><span>Published '+esc(fmt(item.publishedAt))+'</span></div><h3>'+esc(item.title)+'</h3>'+(item.summary?'<p>'+esc(item.summary)+'</p>':'')+'</a>';
    }).join(""):'<div class="y54-empty">No matching items were returned by the discovery feed. Check the external source directory for the latest announcements.</div>';
  }
  function renderTimeline(){
    const pref=currentPref();
    const timeline=[
      ...state.jma.filter(item=>prefMatch(item,pref)).map(item=>({type:"official",time:item.publishedAt||item.updatedAt,title:(item.warningKinds||[]).join(" / ")||item.title,detail:[...(item.prefectures||[]),...(item.areas||[])].filter(Boolean).slice(0,4).join(" · ")||"JMA winter bulletin"})),
      ...state.snow.filter(item=>prefMatch(item,pref)&&item.next24>=10).map(item=>({type:"forecast",time:item.updated,title:"Forecast snowfall · "+item.name,detail:fmtNumber(item.next24)+" cm expected in the next 24 hours · model estimate"})),
      ...state.operations.filter(item=>!pref||item.prefecture===pref).map(item=>({type:"operations",time:item.asOf,title:"Dated resort snapshot · "+item.name,detail:String(item.state||"unknown").replace(/-/g," ")+" · "+(item.sourceName||"source not named")})),
      ...state.news.filter(item=>!pref||includesRegion(item.title,pref)).slice(0,5).map(item=>({type:"news",time:item.publishedAt,title:item.title,detail:item.sourceName||"News discovery"}))
    ].sort((a,b)=>Date.parse(b.time||0)-Date.parse(a.time||0)).slice(0,16);
    setText("y54TimelineCount",timeline.length+" updates");
    $("y54Timeline").innerHTML=timeline.length?timeline.map(item=>'<article class="y54-timeline-item" data-type="'+esc(item.type)+'"><time class="y54-timeline-time">'+esc(fmt(item.time))+'</time><i class="y54-timeline-mark"></i><div><h3>'+esc(item.title)+'</h3><p>'+esc(item.detail)+'</p></div></article>').join(""):'<div class="y54-empty">No updates match the selected region yet.</div>';
  }
  function renderAll(){
    renderJma();renderSnow();renderOperations();
    renderStories("y54NewsItems",state.news);renderStories("y54EventItems",state.events);
    renderTimeline();fillCategoryVisibility();
    const total=state.jma.length+state.snow.length+state.operations.length+state.news.length+state.events.length;
    setText("y54NewsCount",state.news.length+state.events.length);
    setText("y54UpdatedAt",state.checkedAt?fmt(state.checkedAt):"Waiting for first update");
    return total;
  }
  async function refreshAll(manual=false){
    if(state.busy)return;
    state.busy=true;$("y54Refresh").disabled=true;
    statusLine("Refreshing official bulletins, forecast models, resort snapshots and news discovery…");
    const tasks=[
      ["JMA",loadJma],
      ["snow forecast",loadSnow],
      ["operations",loadOperations],
      ["news",loadNews],
      ["events",loadEvents]
    ];
    const results=await Promise.allSettled(tasks.map(([,fn])=>fn()));
    state.failures=results.map((result,index)=>result.status==="rejected"?tasks[index][0]+": "+result.reason.message:null).filter(Boolean);
    state.checkedAt=new Date().toISOString();
    renderAll();
    const successes=results.filter(result=>result.status==="fulfilled").length;
    statusLine(successes+" of "+tasks.length+" information sources updated"+(state.failures.length?". Some feeds are unavailable; see source links and retry.":"."));
    $("y54Refresh").disabled=false;state.busy=false;
    if(manual&&state.failures.length)console.warn("YUKITERRA LIVE feed errors",state.failures);
  }
  function init(){
    const section=$("live-intelligence");
    if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
    $("y54Refresh")?.addEventListener("click",()=>refreshAll(true));
    $("y54Prefecture")?.addEventListener("change",renderAll);
    $("y54FeedFilter")?.addEventListener("change",fillCategoryVisibility);
    loadResortDirectory().then(()=>refreshAll(false)).catch(error=>{
      statusLine("Dashboard could not initialise: "+error.message);
    });
    let timer=null;
    const startTimer=()=>{if(timer)clearInterval(timer);timer=setInterval(()=>{if(document.visibilityState==="visible")refreshAll(false);},15*60*1000);};
    startTimer();
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refreshAll(false);});
    window.addEventListener("beforeunload",()=>{if(timer)clearInterval(timer);},{once:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();