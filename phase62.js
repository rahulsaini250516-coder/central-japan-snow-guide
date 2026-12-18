/* YUKITERRA JAPAN — Phase 62 Resort Data Intelligence
 * Audits recorded fields and source links; it does not certify external facts.
 */
(() => {
  "use strict";
  const params=new URLSearchParams(location.search);
  const page=params.get("page")||"";
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const validUrl=v=>{try{const u=new URL(String(v||""));return u.protocol==="https:"||u.protocol==="http:";}catch(_){return false;}};
  const STAT_FIELDS=[["summitElevationM","Summit elevation","m"],["baseElevationM","Base elevation","m"],["verticalDropM","Vertical drop","m"],["longestRunM","Longest run","m"],["courses","Ski courses",""],["lifts","Lifts",""],["gondolas","Gondolas",""],["maxGradientDeg","Steepest gradient","°"]];
  let rows=[],filtered=[],seasonRecords={},operationRecords={},priceRecords={};
  const countStats=r=>STAT_FIELDS.filter(([key])=>Number.isFinite(Number(r.mountainStats?.[key]))&&Number(r.mountainStats[key])>0).length;
  function audit(r){
    const s=r.mountainStats||{},statsCount=countStats(r),statsSource=validUrl(s.source),sources=(r.profileSources||[]).filter(x=>validUrl(x.url));
    const webcam=Array.isArray(r.webcams)&&r.webcams.some(x=>validUrl(x.url));
    const trail=validUrl(r.trailMapUrl);
    const difficulty=!!r.courseDifficulty&&["beginner","intermediate","advanced"].every(k=>r.courseDifficulty[k]!==null&&r.courseDifficulty[k]!==undefined&&r.courseDifficulty[k]!==""&&Number.isFinite(Number(r.courseDifficulty[k]))&&Number(r.courseDifficulty[k])>=0&&Number(r.courseDifficulty[k])<=100);
    const checks=[
      !!(Number.isFinite(r.lat)&&Number.isFinite(r.lng)),
      validUrl(r.official),
      sources.length>0,
      statsCount>=4&&statsSource,
      difficulty,
      trail,
      webcam,
      !!r.dataReviewed
    ];
    const coverage=checks.filter(Boolean).length;
    return {...r,_statsCount:statsCount,_statsSource:statsSource,_sources:sources,_webcam:webcam,_trail:trail,_difficulty:difficulty,_coverage:coverage,_season:!!seasonRecords[r.id],_operations:!!operationRecords[r.id],_price:!!priceRecords[r.id]};
  }
  const sourceCell=(url,label)=>validUrl(url)?'<a class="p62-source-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>':'<span class="p62-muted">Not recorded</span>';
  const stateCell=(yes,yesText,noText)=>'<span class="p62-state '+(yes?'p62-state-yes':'p62-state-no')+'">'+esc(yes?yesText:noText)+'</span>';
  function issueMatch(r,issue){
    if(issue==="stats")return r._statsCount<4||!r._statsSource;
    if(issue==="trail")return !r._trail;
    if(issue==="webcam")return !r._webcam;
    if(issue==="sources")return r._sources.length<2;
    if(issue==="review")return !r.dataReviewed||r.dataQuality==="basic"||r.statsStatus!=="verified";
    if(issue==="season")return !r._season;
    if(issue==="operations")return !r._operations;
    if(issue==="price")return !r._price;
    return true;
  }
  function renderSummary(){
    const root=$("#p62Summary");if(!root)return;
    const sourceCount=rows.filter(r=>r._sources.length>0).length;
    const trailCount=rows.filter(r=>r._trail).length;
    const webcamCount=rows.filter(r=>r._webcam).length;
    const metrics=[["DESTINATIONS",rows.length,"Shared directory entries"],["SOURCE-LINKED",sourceCount,"Profile source lists present"],["TRAIL MAP LINKS",trailCount,"Direct map URLs recorded"],["WEBCAM LISTINGS",webcamCount,"Camera URLs recorded"]];
    root.innerHTML=metrics.map(([label,value,note])=>'<article><span>'+esc(label)+'</span><b>'+value+'</b><small>'+esc(note)+'</small></article>').join("");
  }
  function renderCoverage(){
    const root=$("#p62Coverage");if(!root)return;
    const dimensions=[
      ["Coordinates",r=>Number.isFinite(r.lat)&&Number.isFinite(r.lng),"Mapped destination location"],
      ["Official / destination link",r=>validUrl(r.official),"Operator, municipal or destination authority link"],
      ["Profile sources",r=>r._sources.length>0,"At least one named reference"],
      ["Mountain statistics",r=>r._statsCount>=4&&r._statsSource,"Four or more numeric fields plus a source"],
      ["Difficulty mix",r=>r._difficulty,"Beginner / intermediate / advanced breakdown"],
      ["Direct trail map",r=>r._trail,"Direct map URL stored"],
      ["Webcam reference",r=>r._webcam,"At least one camera URL stored"],
      ["Review date",r=>!!r.dataReviewed,"Guide record has a review date"],
      ["Season schedule",r=>r._season,"Separate seasonal dataset"],
      ["Dated operation",r=>r._operations,"Separate operations dataset"],
      ["Ticket price",r=>r._price,"Separate pricing dataset"]
    ];
    root.innerHTML=dimensions.map(([label,test,note])=>{
      const n=rows.filter(test).length,pct=rows.length?Math.round(n/rows.length*100):0;
      return '<article class="p62-coverage-card"><div><span>'+esc(label)+'</span><b>'+n+' / '+rows.length+'</b></div><div class="p62-track"><i style="width:'+pct+'%"></i></div><small>'+pct+'% · '+esc(note)+'</small></article>';
    }).join("");
    const note=$("#p62CoverageNote");if(note)note.textContent="11 dimensions · "+rows.length+" destinations · counts update from shared records";
  }
  function filteredRows(){
    const q=($("#p62Search")?.value||"").trim().toLowerCase(),pref=$("#p62Prefecture")?.value||"",issue=$("#p62Issue")?.value||"all";
    let list=rows.filter(r=>(!pref||r.prefecture===pref)&&issueMatch(r,issue)&&(!q||[r.name,r.japaneseName,r.prefecture,r.area,r.region,r.id].join(" ").toLowerCase().includes(q)));
    const sort=$("#p62Sort")?.value||"priority";
    if(sort==="coverage-low")list.sort((a,b)=>a._coverage-b._coverage||a.name.localeCompare(b.name));
    else if(sort==="coverage-high")list.sort((a,b)=>b._coverage-a._coverage||a.name.localeCompare(b.name));
    else if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
    else if(sort==="prefecture")list.sort((a,b)=>a.prefecture.localeCompare(b.prefecture)||a.name.localeCompare(b.name));
    else list.sort((a,b)=>priority(b)-priority(a)||a._coverage-b._coverage||a.name.localeCompare(b.name));
    return list;
  }
  function priority(r){
    return (r._statsCount<4||!r._statsSource?4:0)+(!r._trail?2:0)+(!r._webcam?1:0)+(r._sources.length<2?1:0)+(!r._season?1:0)+(!r._operations?1:0)+(!r._price?1:0)+(!r.dataReviewed?2:0);
  }
  function renderRows(){
    filtered=filteredRows();
    const count=$("#p62ResultCount");if(count)count.textContent=filtered.length+" of "+rows.length+" destinations";
    const body=$("#p62Rows"),mobile=$("#p62MobileRows");
    if(body)body.innerHTML=filtered.map(r=>{
      const seasonBits=[["Season",r._season],["Operations",r._operations],["Price",r._price]].map(([l,v])=>'<span class="p62-mini '+(v?"has":"missing")+'">'+l+': '+(v?"yes":"—")+'</span>').join("");
      return '<tr><td><b>'+esc(r.name)+'</b><small>'+esc(r.prefecture)+' · '+esc(r.area||"")+'</small></td><td><b>'+r._coverage+'/8</b><small>'+Math.round(r._coverage/8*100)+'% recorded</small><div class="p62-row-track"><i style="width:'+r._coverage/8*100+'%"></i></div></td><td>'+stateCell(r._statsCount>=4&&r._statsSource,r._statsCount+'/8 fields','Incomplete · '+r._statsCount+'/8')+'</td><td>'+stateCell(r._trail,"Direct link","Not recorded")+'</td><td>'+stateCell(r._webcam,"Listed","Not recorded")+'</td><td><div class="p62-mini-stack">'+seasonBits+'</div></td><td><div class="p62-source-stack">'+sourceCell(r.official,"Official / destination")+sourceCell(r.mountainStats?.source,"Mountain stats")+'</div><small>'+r._sources.length+' profile refs</small></td><td><a class="p62-open" href="./?page=resort&amp;id='+encodeURIComponent(r.id)+'">Open ↗</a></td></tr>';
    }).join("")||'<tr><td colspan="8" class="p62-empty">No destinations match these filters.</td></tr>';
    if(mobile)mobile.innerHTML=filtered.map(r=>'<article class="p62-mobile-card"><div><span>'+esc(r.prefecture)+' · '+esc(r.area||"")+'</span><b>'+esc(r.name)+'</b></div><div class="p62-mobile-stats"><strong>'+r._coverage+'/8 <small>coverage</small></strong>'+stateCell(r._statsCount>=4&&r._statsSource,r._statsCount+'/8 stats','Stats incomplete')+stateCell(r._trail,"Trail map","No trail map")+stateCell(r._webcam,"Webcam","No webcam")+'</div><div class="p62-mobile-meta"><span>Season '+(r._season?"✓":"—")+'</span><span>Operations '+(r._operations?"✓":"—")+'</span><span>Price '+(r._price?"✓":"—")+'</span></div><a class="p62-open" href="./?page=resort&amp;id='+encodeURIComponent(r.id)+'">Open resort profile ↗</a></article>').join("")||'<p class="p62-empty">No destinations match these filters.</p>';
  }
  function exportCsv(){
    const cols=["name","japaneseName","prefecture","area","coverageChecks","coveragePercent","mountainStatsFieldsRecorded","mountainStatsSource","trailMapUrl","webcamListed","profileSourceCount","seasonRecord","operationsRecord","priceRecord","dataReviewed","dataQuality","official"];
    const records=filtered.map(r=>({name:r.name,japaneseName:r.japaneseName||"",prefecture:r.prefecture,area:r.area,coverageChecks:r._coverage,coveragePercent:Math.round(r._coverage/8*100),mountainStatsFieldsRecorded:r._statsCount,mountainStatsSource:r.mountainStats?.source||"",trailMapUrl:r.trailMapUrl||"",webcamListed:r._webcam?"yes":"no",profileSourceCount:r._sources.length,seasonRecord:r._season?"yes":"no",operationsRecord:r._operations?"yes":"no",priceRecord:r._price?"yes":"no",dataReviewed:r.dataReviewed||"",dataQuality:r.dataQuality||"",official:r.official||""}));
    const csv=[cols.join(","),...records.map(r=>cols.map(k=>'"'+String(r[k]??"").replace(/"/g,'""')+'"').join(","))].join("\r\n");
    const blob=new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="yukiterra-resort-data-audit.csv";document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);
  }
  function profilePanel(r){
    const shell=$("#profileMount .profile-shell");if(!shell||shell.querySelector("#p62-profile-audit"))return;
    const s=r.mountainStats||{},statRows=STAT_FIELDS.map(([key,label,unit])=>{
      const value=Number.isFinite(Number(s[key]))&&Number(s[key])>0?Number(s[key]).toLocaleString()+(unit?" "+unit:""):"Not recorded";
      return '<div><span>'+esc(label)+'</span><b>'+esc(value)+'</b></div>';
    }).join("");
    const sources=(r.profileSources||[]).filter(x=>validUrl(x.url)).map(x=>'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.label||"Source")+' ↗</a>').join("");
    const statsSource=validUrl(s.source)?'<a href="'+esc(s.source)+'" target="_blank" rel="noopener noreferrer">'+esc(s.sourceName||"Mountain statistics reference")+' ↗</a>':'<span>Mountain-statistics source not recorded</span>';
    const panel=document.createElement("section");panel.id="p62-profile-audit";panel.className="p62-profile-audit";
    panel.innerHTML='<div class="p62-profile-head"><span>PHASE 62 · DATA INTELLIGENCE</span><b>'+r._coverage+'/8 coverage checks</b></div><h3>Mountain facts & source coverage</h3><p>These values describe what this guide currently records. They are not a live verification of the resort or its current operating status.</p><div class="p62-profile-stat-grid">'+statRows+'</div><div class="p62-profile-foot"><div><strong>Mountain statistics reference</strong>'+statsSource+'<small>'+(s.sourceSeason?"Reference period: "+esc(s.sourceSeason):"Reference period not specified")+' · Dataset status: '+esc(r.statsStatus||"not recorded")+'</small></div><div><strong>Trail map</strong>'+(r._trail?'<a href="'+esc(r.trailMapUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(r.trailMapLabel||"Open direct map")+' ↗</a>':'<span>No direct trail-map URL recorded</span>')+'</div><div><strong>Webcam references</strong><span>'+ (r.webcams||[]).filter(x=>validUrl(x.url)).length+' camera link(s) in master record</span></div><div><strong>Profile source list</strong>'+(sources||'<span>No profile sources listed</span>')+'</div></div><small class="p62-profile-note">Guide review date: '+esc(r.dataReviewed||"not recorded")+'. A source link indicates traceability, not independent confirmation. Confirm the latest information with the resort operator.</small>';
    const provenance=$("#p524-provenance",shell);if(provenance)provenance.insertAdjacentElement("afterend",panel);else shell.append(panel);
  }
  async function initDashboard(){
    if(page!=="data-intelligence")return;
    try{
      const api=window.CJSnowData;if(!api)throw new Error("Shared resort data service is unavailable.");
      const [resorts,season,operations,prices]=await Promise.all([api.resorts(),api.season(),api.operations(),api.pricing()]);
      seasonRecords=season?.records||{};operationRecords=Object.fromEntries((operations?.resorts||[]).map(item=>[item.id,item]));priceRecords=prices||{};
      rows=(Array.isArray(resorts)?resorts:[]).map(audit);
      const select=$("#p62Prefecture");
      [...new Set(rows.map(r=>r.prefecture))].sort().forEach(p=>{const o=document.createElement("option");o.value=p;o.textContent=p;select?.append(o);});
      renderSummary();renderCoverage();renderRows();
      const updated=$("#p62Updated");if(updated)updated.textContent="Audit built: "+new Date().toLocaleString();
      ["p62Search","p62Prefecture","p62Issue","p62Sort"].forEach(id=>$("#"+id)?.addEventListener(id==="p62Search"?"input":"change",renderRows));
      $("#p62Export")?.addEventListener("click",exportCsv);
    }catch(error){
      const root=$("#p62Rows");if(root)root.innerHTML='<tr><td colspan="8" class="p62-empty">Data audit could not load: '+esc(error.message)+'</td></tr>';
    }
  }
  async function initProfile(){
    if(page!=="resort")return;
    const id=params.get("id")||params.get("resort")||"";
    if(!id)return;
    try{
      const resorts=await window.CJSnowData?.resorts?.();const raw=resorts?.find(r=>r.id===id);if(!raw)return;
      const r=audit(raw),mount=$("#profileMount");if(!mount)return;
      const attempt=()=>profilePanel(r);
      attempt();const observer=new MutationObserver(attempt);observer.observe(mount,{childList:true,subtree:true});
      window.setTimeout(()=>observer.disconnect(),20000);
    }catch(error){console.warn("Phase 62 profile data audit unavailable:",error);}
  }
  if(page==="data-intelligence")initDashboard();
  if(page==="resort"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initProfile,{once:true});else initProfile();}
})();
