/* Central Japan Snow Guide — Phase 23.0 seasonal data interface */
(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(window.location.search);
  const seasonPath = "data/resort-season.json";
  let dataset = null;
  let resorts = [];
  const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const safeUrl = value => {
    try { const url=new URL(String(value||"")); return url.protocol==="https:"?url.href:""; }
    catch(_) { return ""; }
  };
  const todayJst = () => {
    const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
    const o=Object.fromEntries(p.map(x=>[x.type,x.value]));
    return o.year+"-"+o.month+"-"+o.day;
  };
  const dateText = value => {
    if(!value)return "Not published";
    const d=new Date(value+"T12:00:00+09:00");
    return Number.isNaN(d.getTime())?value:d.toLocaleDateString("en-GB",{timeZone:"Asia/Tokyo",day:"numeric",month:"short",year:"numeric"});
  };
  const money = value => value===null||value===undefined||value===""?"Not listed":Number(value)===0?"Free":Number.isFinite(Number(value))?"¥"+Math.round(Number(value)).toLocaleString("ja-JP"):"Not listed";
  const attentionStates = new Set(["postponed","postponed-reported","partial-reported","suspended-reported"]);
  function statePresentation(record) {
    const state=record.operatorState||"not-verified";
    if(state==="postponed")return {label:"Opening postponed",className:"attention"};
    if(state==="postponed-reported")return {label:"Postponed · secondary report",className:"attention"};
    if(state==="suspended-reported")return {label:"Skiing suspended · snapshot",className:"attention"};
    if(state==="partial-reported")return {label:"Partial operation · snapshot",className:"attention"};
    if(state==="opened-reported")return {label:"Opened · dated report",className:"open"};
    if(record.plannedOpeningDate){
      if(record.plannedOpeningDate>todayJst())return {label:"Scheduled · not confirmed open",className:"upcoming"};
      if(record.plannedOpeningDate===todayJst())return {label:"Scheduled today · confirm operation",className:"attention"};
      return {label:"Schedule date passed · verify today",className:"attention"};
    }
    return {label:"Operating status not captured",className:""};
  }
  function scheduleDisplay(record) {
    if(record.plannedOpeningDate && record.openingDateKind==="actual")return "Reported first opening";
    if(record.plannedOpeningDate)return "Published opening date";
    return "Opening date";
  }
  function priceText(reference) {
    if(!reference)return {value:"Not captured",meta:"No comparison row recorded"};
    if(reference.status==="prior-season-reference")return {
      value:money(reference.adult),
      meta:"Previous-season reference only · "+reference.season
    };
    if(reference.status==="current-season-reference")return {
      value:money(reference.adult),
      meta:"Ticket-counter benchmark · "+reference.season+" · checked "+dateText(reference.checkedAt)
    };
    return {value:"Not listed",meta:"No current comparison benchmark"};
  }
  function renderSummary(records) {
    const root=$("#seasonSummary");if(!root)return;
    const snapshots=records.filter(r=>["official","secondary-snapshot"].includes(r.statusSourceType)).length;
    const currentPrices=records.filter(r=>r.ticketCounter?.status==="current-season-reference").length;
    const planned=records.filter(r=>r.plannedOpeningDate).length;
    const values=[
      ["RESORTS IN DIRECTORY",records.length],
      ["PUBLISHED OPENING DATES",planned],
      ["DATED STATUS SNAPSHOTS",snapshots],
      ["2026–27 PRICE REFERENCES",currentPrices]
    ];
    root.innerHTML=values.map(([label,value])=>'<article class="phase23-summary-card"><span>'+esc(label)+'</span><b>'+esc(value)+'</b></article>').join("");
  }
  function matchesFilter(record, query, prefecture, mode) {
    const base=resorts.find(item=>item.id===record.id);
    const hay=[record.name,record.prefecture,record.id,base?.area,base?.region].join(" ").toLowerCase();
    if(query&&!hay.includes(query))return false;
    if(prefecture&&record.prefecture!==prefecture)return false;
    const datePassed=!!record.plannedOpeningDate&&record.plannedOpeningDate<=todayJst()&&!attentionStates.has(record.operatorState)&&record.openingDateKind!=="actual";
    if(mode==="attention"&&!attentionStates.has(record.operatorState))return false;
    if(mode==="upcoming"&&!(record.plannedOpeningDate>todayJst()))return false;
    if(mode==="past-unverified"&&!datePassed)return false;
    if(mode==="current-price"&&record.ticketCounter?.status!=="current-season-reference")return false;
    return true;
  }
  function renderSeasonCard(record) {
    const state=statePresentation(record);
    const base=resorts.find(item=>item.id===record.id);
    const areaLabel=[record.prefecture,base?.area].filter(Boolean).join(" · ");
    const opening=record.plannedOpeningDate?dateText(record.plannedOpeningDate):"Not captured";
    const closing=record.plannedClosingDate?dateText(record.plannedClosingDate):"Not captured";
    const price=priceText(record.ticketCounter);
    const sourceUrl=safeUrl(record.scheduleSourceUrl);
    const statusUrl=safeUrl(record.statusSourceUrl);
    const officialUrl=safeUrl(base?.official);
    const refs=[];
    if(sourceUrl)refs.push('<a href="'+esc(sourceUrl)+'" target="_blank" rel="noopener">Schedule source ↗</a>');
    if(statusUrl){const statusLabel=record.statusSourceType==="official"?"Official source notice ↗":record.statusSourceType==="secondary-snapshot"?"Dated status snapshot ↗":"Official resort site ↗";refs.push('<a href="'+esc(statusUrl)+'" target="_blank" rel="noopener">'+statusLabel+'</a>');}
    if(officialUrl)refs.push('<a href="'+esc(officialUrl)+'" target="_blank" rel="noopener">Official resort ↗</a>');
    const priceMeta=record.ticketCounter?.status==="prior-season-reference"?"Previous season only; do not use as a 2026–27 quote.":price.meta;
    const priceNote=record.ticketCounter?.note||"No additional price conditions recorded.";
    const priceSource=safeUrl(record.ticketCounter?.sourceUrl);
    const priceMarkup=record.ticketCounter
      ? '<div class="phase23-price"><div><span class="phase23-price-label">ADULT 1-DAY · COUNTER COMPARISON</span><b class="phase23-price-value">'+esc(price.value)+'</b><small>'+esc(priceMeta)+'</small><small>'+esc(priceNote)+'</small>'+(priceSource?'<small><a href="'+esc(priceSource)+'" target="_blank" rel="noopener">Ticket reference source ↗</a></small>':"")+'</div><div><span class="phase23-price-label">CHILD / SENIOR</span><b class="phase23-price-value">'+esc(money(record.ticketCounter.child))+' / '+esc(money(record.ticketCounter.senior))+'</b><small>Half day: '+esc(money(record.ticketCounter.half))+'</small></div></div>'
      : '<div class="phase23-price"><div><span class="phase23-price-label">TICKET COMPARISON</span><b class="phase23-price-value">Not captured</b><small>Use the current resort pricing page.</small></div></div>';
    const summary=record.statusSummary||"No current operating update is recorded. Check the operator before travelling.";
    return '<article class="phase23-season-card"><div class="phase23-card-top"><span class="phase23-location">'+esc(areaLabel||record.prefecture)+'</span><span class="phase23-badge '+esc(state.className)+'">'+esc(state.label)+'</span></div><h3>'+esc(record.name)+'</h3><div class="phase23-date-line"><div class="phase23-date-cell"><span>'+esc(scheduleDisplay(record))+'</span><b>'+esc(opening)+'</b></div><div class="phase23-date-cell"><span>Planned closing</span><b>'+esc(closing)+'</b></div></div><p class="phase23-note">'+esc(summary)+'</p><p class="phase23-source-date">'+(record.statusAsOf?esc((record.statusSourceLabel||"Status source")+" · as of "+dateText(record.statusAsOf)):esc("Operating status not independently captured"))+(record.scheduleCheckedAt?esc(" · "+(record.scheduleSourceLabel||"Schedule source")+" checked "+dateText(record.scheduleCheckedAt)):"")+'</p>'+priceMarkup+'<div class="phase23-card-links">'+refs.join("")+'</div></article>';
  }
  function renderGrid() {
    const grid=$("#seasonStatusGrid");if(!grid||!dataset)return;
    const query=($("#seasonSearch")?.value||"").trim().toLowerCase();
    const prefecture=$("#seasonPrefecture")?.value||"";
    const mode=$("#seasonStatusFilter")?.value||"all";
    const sort=$("#seasonSort")?.value||"date";
    let rows=Object.values(dataset.records||{}).filter(r=>matchesFilter(r,query,prefecture,mode));
    rows.sort((a,b)=>{
      if(sort==="name")return a.name.localeCompare(b.name);
      if(sort==="price"){
        const av=a.ticketCounter?.adult, bv=b.ticketCounter?.adult;
        return (Number.isFinite(av)?av:Number.POSITIVE_INFINITY)-(Number.isFinite(bv)?bv:Number.POSITIVE_INFINITY)||a.name.localeCompare(b.name);
      }
      return (a.plannedOpeningDate||"9999-99-99").localeCompare(b.plannedOpeningDate||"9999-99-99")||a.name.localeCompare(b.name);
    });
    const all=Object.values(dataset.records||{});
    $("#seasonDataStatus").textContent="Showing "+rows.length+" of "+all.length+" resorts · season "+dataset.season+" · data reviewed "+dateText(dataset.reviewedAt)+". Planned dates remain subject to snow and operator changes.";
    grid.innerHTML=rows.map(renderSeasonCard).join("")||'<div class="phase23-empty">No resorts match these filters. Try another prefecture or status.</div>';
  }
  function initSeasonPage() {
    const section=$("#seasonal-status");
    if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
    const select=$("#seasonPrefecture");
    [...new Set(Object.values(dataset.records).map(r=>r.prefecture).filter(Boolean))].sort().forEach(name=>select.add(new Option(name,name)));
    ["seasonSearch","seasonPrefecture","seasonStatusFilter","seasonSort"].forEach(id=>{
      const node=$("#"+id);if(node)node.addEventListener(id==="seasonSearch"?"input":"change",renderGrid);
    });
    renderSummary(Object.values(dataset.records));
    renderGrid();
  }
  function renderProfileSeasonal(id) {
    const root=$("#profileSeasonal");if(!root)return;
    const record=dataset.records?.[id];
    if(!record){root.textContent="Seasonal data has not yet been captured for this resort.";return;}
    const state=statePresentation(record);
    const price=priceText(record.ticketCounter);
    const source=safeUrl(record.scheduleSourceUrl), status=safeUrl(record.statusSourceUrl), official=safeUrl(resorts.find(r=>r.id===id)?.official), priceSource=safeUrl(record.ticketCounter?.sourceUrl);
    const counter=record.ticketCounter;
    const metrics=counter?'<div class="profile-seasonal-metrics"><span>Adult '+esc(money(counter.adult))+'</span><span>Child '+esc(money(counter.child))+'</span><span>Senior '+esc(money(counter.senior))+'</span><span>Half day '+esc(money(counter.half))+'</span></div>':"";
    const priceExtra=counter?.status==="prior-season-reference"?"Prior season only — not a 2026–27 quote.":price.meta;
    const priceNote=counter?.note||"No additional price conditions recorded.";
    const statusLinkLabel=record.statusSourceType==="official"?"Official source · "+(record.statusSourceLabel||"notice")+" ↗":record.statusSourceType==="secondary-snapshot"?"Dated status snapshot · "+(record.statusSourceLabel||"source")+" ↗":"Official resort site ↗";
    root.innerHTML='<div class="profile-seasonal-panel"><div class="profile-seasonal-state"><strong>'+esc(state.label)+'</strong><span>'+esc(record.statusSummary||"No current operator update captured.")+'</span></div><div class="profile-seasonal-state"><strong>'+(record.plannedOpeningDate?esc(dateText(record.plannedOpeningDate)):"Not published")+'</strong><span>Opening date · planned dates are not operation confirmation</span><span style="margin-top:6px">Planned close: '+esc(dateText(record.plannedClosingDate))+'</span></div><div class="profile-seasonal-price"><strong>'+esc(price.value)+'</strong><span>Adult one-day counter comparison · '+esc(priceExtra)+'</span>'+metrics+'<span>'+esc(priceNote)+'</span>'+(priceSource?'<a href="'+esc(priceSource)+'" target="_blank" rel="noopener">Ticket reference source ↗</a>':"")+'</div><p>Season '+esc(dataset.season)+' · seasonal record reviewed '+esc(dateText(dataset.reviewedAt))+' · status snapshot date: '+esc(dateText(record.statusAsOf))+'. Check the operator immediately before travel.</p><div class="profile-seasonal-links">'+(source?'<a href="'+esc(source)+'" target="_blank" rel="noopener">Schedule source ↗</a>':"")+(status?'<a href="'+esc(status)+'" target="_blank" rel="noopener">'+statusLinkLabel+'</a>':"")+(official?'<a href="'+esc(official)+'" target="_blank" rel="noopener">Official resort ↗</a>':"")+'<a href="./?page=snow-intelligence#seasonal-status">Regional season watch ↗</a></div></div>';
  }
  async function init() {
    try{
      const [seasonResponse,resortResponse]=await Promise.all([
        fetch(seasonPath,{cache:"no-cache"}),
        fetch("data/resorts.json",{cache:"no-cache"})
      ]);
      if(!seasonResponse.ok)throw new Error("Seasonal data request failed: HTTP "+seasonResponse.status);
      dataset=await seasonResponse.json();
      if(resortResponse.ok)resorts=await resortResponse.json();
      initSeasonPage();
      if(params.get("page")==="resort"&&params.get("id")){
        const id=params.get("id");
        renderProfileSeasonal(id);
        const mount=$("#profileMount");
        if(mount&&!$("#profileSeasonal")){
          const observer=new MutationObserver(()=>{
            if($("#profileSeasonal")){renderProfileSeasonal(id);observer.disconnect();}
          });
          observer.observe(mount,{childList:true,subtree:true});
        }
      }
    }catch(error){
      const status=$("#seasonDataStatus");if(status)status.textContent="Seasonal information could not load: "+error.message;
      const profile=$("#profileSeasonal");if(profile)profile.textContent="Seasonal information is temporarily unavailable. Open the official resort website for current details.";
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
