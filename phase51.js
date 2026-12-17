/* YUKITERRA JAPAN — Phase 51 resort intelligence dashboard */
(() => {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  if (params.get("page") !== "resort") return;

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
  const numeric = value => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
  const fmt = (value, digits=0) => numeric(value) ? Number(value).toLocaleString("en-US",{maximumFractionDigits:digits,minimumFractionDigits:digits}) : "—";
  const weatherText = code => {
    const n=Number(code);
    if(n===0)return "Clear";
    if([1,2,3].includes(n))return "Cloudy";
    if([45,48].includes(n))return "Fog";
    if([51,53,55,56,57].includes(n))return "Drizzle";
    if([61,63,65,66,67,80,81,82].includes(n))return "Rain / showers";
    if([71,73,75,77,85,86].includes(n))return "Snow / snow showers";
    if([95,96,99].includes(n))return "Thunderstorm";
    return "Conditions unavailable";
  };
  const weatherIcon = code => [71,73,75,77,85,86].includes(Number(code)) ? "❄" :
    [61,63,65,66,67,80,81,82].includes(Number(code)) ? "☂" :
    [1,2,3,45,48].includes(Number(code)) ? "☁" : "☀";
  const dateTime = value => {
    if(!value)return "Not reported";
    const date=new Date(value);
    return Number.isNaN(date.getTime())?String(value):date.toLocaleString("en-US",{timeZone:"Asia/Tokyo",dateStyle:"medium",timeStyle:"short"})+" JST";
  };
  const operationLabel = state => {
    const key=String(state||"").toLowerCase();
    if(["open","operating","fully-open","open-as-reported"].includes(key))return "Reported open";
    if(["closed","closed-for-season","not-operating"].includes(key))return "Reported closed";
    if(["delayed","postponed"].includes(key))return "Opening postponed";
    if(["partial","partially-open","limited"].includes(key))return "Partially operating";
    return "Unknown";
  };
  const operationTone = state => {
    const label=operationLabel(state);
    return label==="Reported open"?"is-open":label==="Reported closed"||label==="Opening postponed"?"is-closed":"is-unknown";
  };

  async function json(path) {
    const response=await fetch(path,{cache:"no-cache"});
    if(!response.ok)throw new Error(path+" returned HTTP "+response.status);
    return response.json();
  }
  async function weatherFor(resort) {
    if(!numeric(resort.lat)||!numeric(resort.lng))throw new Error("Resort weather coordinates are not recorded.");
    const query=new URLSearchParams({
      latitude:String(resort.lat),longitude:String(resort.lng),timezone:"Asia/Tokyo",
      forecast_days:"2",current:"temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m",
      hourly:"snow_depth,snowfall"
    });
    const response=await fetch("https://api.open-meteo.com/v1/forecast?"+query.toString(),{cache:"no-store",signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw new Error("Weather service returned HTTP "+response.status);
    return response.json();
  }
  function card(label,value,detail,icon,tone="") {
    return '<article class="p51-intel-card '+tone+'"><div class="p51-intel-card-top"><span>'+esc(label)+'</span><i aria-hidden="true">'+icon+'</i></div><b>'+value+'</b><small>'+esc(detail)+'</small></article>';
  }
  function render(resort,operations,season,weather,errors) {
    const op=operations||{};
    const seasonInfo=season||{};
    const current=weather?.current||{};
    const hourly=weather?.hourly||{};
    const now=current.time?new Date(current.time).getTime():Date.now();
    const times=hourly.time||[];
    let start=times.findIndex(value=>new Date(value).getTime()>=now);
    if(start<0)start=0;
    const snow=hourly.snowfall||[];
    const next24=snow.slice(start,start+24).reduce((sum,value)=>sum+(Number(value)||0),0);
    const depth=hourly.snow_depth?.[start];
    const currentConditions=weather
      ? weatherIcon(current.weather_code)+" "+fmt(current.temperature_2m,1)+"°C · "+weatherText(current.weather_code)
      : "Weather unavailable";
    const currentDetail=weather
      ? "Model point · feels like "+fmt(current.apparent_temperature,1)+"°C · wind "+fmt(current.wind_speed_10m)+" km/h"
      : (errors.weather||"Retry the detailed weather section below.");
    const modelSnow=weather?fmt(next24,1)+" cm":"—";
    const modelDepth=weather&&numeric(depth)?fmt(Number(depth)*100)+" cm":"—";
    const reportedDepth=numeric(op.snowDepthCm)?fmt(op.snowDepthCm)+" cm":"Not reported";
    const lifts=Array.isArray(op.lifts)?op.lifts:[];
    const liftKnown=lifts.filter(item=>item&&item.status).length;
    const liftDetail=liftKnown
      ? liftKnown+" of "+lifts.length+" lift records have a status"
      : "No lift-by-lift status recorded";
    const opState=operationLabel(op.operationState);
    const opDetail=op.asOf?"Source update: "+dateTime(op.asOf):"No dated operating observation recorded";
    const opening=seasonInfo.plannedOpeningDate
      ? new Date(seasonInfo.plannedOpeningDate+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})
      : "Not published";
    const scheduleDetail=seasonInfo.statusSummary||("Season "+(seasonInfo.season||"schedule")+" · planned dates are not live confirmation.");
    const cameraCount=(Array.isArray(resort.webcams)?resort.webcams:[]).filter(camera=>camera&&/^https:\/\//i.test(camera.url||"")).length;
    const sourceName=op.sourceName||seasonInfo.statusSourceLabel||"Official resort information";
    const sourceUrl=op.sourceUrl||seasonInfo.statusSourceUrl||resort.official||"";
    const sourceLink=/^https:\/\//i.test(sourceUrl)?'<a href="'+esc(sourceUrl)+'" target="_blank" rel="noopener noreferrer">View source ↗</a>':"";
    const updated=[op.asOf,seasonInfo.statusAsOf,seasonInfo.scheduleCheckedAt].filter(Boolean).sort().pop();
    const dashboard=document.createElement("section");
    dashboard.className="p51-intelligence";
    dashboard.id="profile-intelligence";
    dashboard.setAttribute("aria-labelledby","p51-intelligence-title");
    dashboard.innerHTML=
      '<div class="p51-intel-heading"><div><span class="profile-section-kicker">RESORT INTELLIGENCE · '+esc(seasonInfo.season||"2026–27")+'</span><h2 id="p51-intelligence-title">Mountain conditions at a glance</h2><p>Weather is a forecast model. Operating and snow-depth figures appear only when a dated resort report is recorded.</p></div><span class="p51-intel-updated">Guide update: '+esc(updated||"Not recorded")+'</span></div>'+
      '<div class="p51-intel-grid">'+
      card("WEATHER",esc(currentConditions),currentDetail,"☁",weather?"":"is-unavailable")+
      card("NEXT 24H SNOWFALL",modelSnow,"Open-Meteo forecast · modelled snowfall","❄",weather?"":"is-unavailable")+
      card("SNOW DEPTH · MODEL",modelDepth,"Modelled at mapped resort coordinates; not a slope measurement","◒",weather&&numeric(depth)?"":"is-unavailable")+
      card("SNOW DEPTH · REPORTED",reportedDepth,op.asOf?"Resort data · "+dateTime(op.asOf):"No resort-reported measurement available","▤",numeric(op.snowDepthCm)?"":"is-unknown")+
      card("LIFT / RESORT STATUS",'<span class="p51-status '+operationTone(op.operationState)+'">'+esc(opState)+'</span>',opDetail+" · "+liftDetail,"↗",operationTone(op.operationState))+
      card("PLANNED OPENING",esc(opening),scheduleDetail,"◷","")+
      card("RESORT WEBCAMS",cameraCount+" listed","Open the webcam collection further down this profile","◎","")+
      '</div><div class="p51-intel-foot"><span>Operational source: '+esc(sourceName)+'</span>'+sourceLink+'<span>Always confirm daily lift and slope operation with the resort operator.</span></div>'+
      '<p class="p51-intel-disclaimer">A blank or Unknown value means this guide has no verified report for that field. Forecast snowfall and model snow depth must not be treated as measured snow conditions.</p>';
    const glance=document.querySelector("#profileMount .profile-glance");
    const nav=document.querySelector("#profileMount .profile-anchor-nav");
    if(glance)glance.insertAdjacentElement("afterend",dashboard);
    else if(nav)nav.insertAdjacentElement("beforebegin",dashboard);
    else document.getElementById("profileMount")?.prepend(dashboard);
  }
  async function enhance() {
    const mount=document.getElementById("profileMount");
    if(!mount||mount.dataset.phase51Ready==="true")return;
    const title=mount.querySelector("#profilePageTitle");
    if(!title||/Loading resort|Preparing resort/i.test(title.textContent))return;
    const resortId=params.get("id")||params.get("resort")||"";
    if(!resortId)return;
    mount.dataset.phase51Ready="true";
    const resort=await (window.CJSnowData?.resorts?.()||Promise.resolve([])).then(rows=>rows.find(item=>item.id===resortId));
    if(!resort){mount.dataset.phase51Ready="false";return;}
    const [opsData,seasonData,weatherResult]=await Promise.allSettled([
      json("./data/resort-operations.json"),json("./data/resort-season.json"),weatherFor(resort)
    ]);
    const ops=opsData.status==="fulfilled"?(opsData.value.resorts||[]).find(item=>item.id===resortId):null;
    const season=seasonData.status==="fulfilled"?(seasonData.value.records||{})[resortId]:null;
    const weather=weatherResult.status==="fulfilled"?weatherResult.value:null;
    const errors={weather:weatherResult.status==="rejected"?weatherResult.reason?.message:""};
    render(resort,ops,season,weather,errors);
  }
  function watch() {
    const mount=document.getElementById("profileMount");
    if(!mount)return;
    const observer=new MutationObserver(()=>{if(mount.querySelector(".profile-anchor-nav"))enhance();});
    observer.observe(mount,{childList:true,subtree:true});
    enhance();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watch,{once:true});
  else watch();
})();
