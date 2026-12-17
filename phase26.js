/* Phase 26 — route-aware winter road preparation */
(() => {
  "use strict";
  const $=id=>document.getElementById(id),KEY="cjsnow-phase26-checklist-v1";
  const state={resorts:[],roads:[]};
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const yen=v=>"¥"+Number(v||0).toLocaleString("ja-JP");
  function destination(){return state.resorts.find(r=>r.id===$("p26Resort").value);}
  function buildRoute(){
    const r=destination();if(!r)return;
    const origin=$("p26Origin").value.trim(),mode=$("p26Mode").value;
    const url=new URL("https://www.google.com/maps/dir/");
    url.searchParams.set("api","1");url.searchParams.set("destination",r.name+", "+r.area+", "+r.prefecture+", Japan");url.searchParams.set("travelmode",mode);
    if(origin)url.searchParams.set("origin",origin);
    $("p26Route").href=url.toString();
    $("p26Route").textContent=mode==="driving"?"Open driving route in Google Maps ↗":"Open public-transport route in Google Maps ↗";
    renderRoadSources();
  }
  function renderRoadSources(){
    const r=destination(),originPref=$("p26OriginPrefecture").value,targetPref=r?.prefecture;
    if(!targetPref){$("p26RoadSources").innerHTML='<div class="phase26-empty">Select a destination resort to show road portals.</div>';return;}
    const wanted=[...new Set([originPref,targetPref].filter(Boolean))];
    const rows=state.roads.filter(x=>wanted.includes(x.prefecture));
    const sources=rows.flatMap(x=>(x.sources||[]).map(s=>({pref:x.prefecture,area:x.area,source:s})));
    $("p26SourceCount").textContent=sources.length+" source portals · "+wanted.join(" / ");
    $("p26RoadSources").innerHTML=sources.map(x=>'<article class="p26-road-card"><div><span>'+esc(x.pref)+' · '+esc(x.area||"")+'</span><b>'+esc(x.source.name)+'</b></div><small>'+esc(x.source.operator||"Road authority")+' · '+esc(x.source.kind||"Official road information")+'</small><p>'+esc(x.source.note||"Open the official source and confirm its latest update and relevant camera coverage.")+'</p><a href="'+esc(x.source.url)+'" target="_blank" rel="noopener noreferrer">Open official road portal ↗</a></article>').join("")||'<div class="phase26-empty">No portal record is available for the selected prefecture. Use the national road links above.</div>';
  }
  function calculate(){
    const km=Number($("p26Km").value),eff=Number($("p26Efficiency").value),price=Number($("p26FuelPrice").value),tolls=Number($("p26Tolls").value||0),parking=Number($("p26Parking").value||0);
    const out=$("p26Estimate");
    if(!Number.isFinite(km)||km<=0||!Number.isFinite(eff)||eff<=0||!Number.isFinite(price)||price<0){out.textContent="Enter a positive return distance, a valid km/L value and a valid fuel price. No route distance is estimated for you.";return;}
    const litres=km/eff,fuel=litres*price,total=fuel+tolls+parking;
    out.innerHTML='<div><span>ESTIMATED FUEL</span><b>'+litres.toFixed(1)+' L · '+yen(fuel)+'</b></div><div><span>RETURN TOLLS + PARKING</span><b>'+yen(tolls+parking)+'</b></div><div class="p26-cost-total"><span>ENTERED-COST TOTAL</span><b>'+yen(total)+'</b></div><small>Based only on your entered '+km.toLocaleString("ja-JP")+' km return distance, '+eff+' km/L efficiency and '+yen(price)+'/L fuel price. Actual consumption and charges may differ.</small>';
  }
  function readChecks(){try{const v=JSON.parse(localStorage.getItem(KEY)||"{}");return v&&typeof v==="object"?v:{}}catch(_){return {};}}
  function writeChecks(value){try{localStorage.setItem(KEY,JSON.stringify(value));return true;}catch(_){return false;}}
  function renderChecks(){
    const data=readChecks(),items=[...document.querySelectorAll("[data-p26-check]")],count=items.filter(x=>data[x.dataset.p26Check]).length;
    items.forEach(x=>x.checked=!!data[x.dataset.p26Check]);
    $("p26ChecklistProgress").textContent=count+" of "+items.length+" completed";
  }
  function initChecks(){
    renderChecks();
    document.querySelectorAll("[data-p26-check]").forEach(input=>input.addEventListener("change",()=>{
      const data=readChecks();data[input.dataset.p26Check]=input.checked;writeChecks(data);renderChecks();
    }));
    $("p26Reset").addEventListener("click",()=>{writeChecks({});renderChecks();});
  }
  async function init(){
    if(!$("winter-road-planner"))return;
    try{
      const pair=await Promise.all([fetch("data/resorts.json"),fetch("data/road-cameras.json")]);
      if(pair.some(r=>!r.ok))throw new Error("Resort or road-portal dataset could not be loaded.");
      state.resorts=await pair[0].json();state.roads=await pair[1].json();
      const origin=$("p26OriginPrefecture");
      [...new Set(state.resorts.map(r=>r.prefecture).concat(state.roads.map(r=>r.prefecture)).filter(Boolean))].sort().forEach(p=>{const o=document.createElement("option");o.value=p;o.textContent=p;origin.append(o);});
      origin.value="Toyama";
      state.resorts.forEach(r=>{const o=document.createElement("option");o.value=r.id;o.textContent=r.name+" — "+r.prefecture;$("p26Resort").append(o);});
      const defaultResort=state.resorts.find(r=>r.prefecture==="Toyama")||state.resorts[0];if(defaultResort)$("p26Resort").value=defaultResort.id;
      ["p26Origin","p26OriginPrefecture","p26Resort","p26Mode"].forEach(id=>$(id).addEventListener(id==="p26Origin"?"input":"change",buildRoute));
      $("p26Calculate").addEventListener("click",calculate);
      buildRoute();initChecks();
    }catch(error){$("p26RoadSources").textContent="Winter road planner could not load: "+error.message;}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();