/* Phase 29 — dated, source-attributed lift and snow reports */
(() => {
 "use strict";
 const $=id=>document.getElementById(id),state={rows:[],resorts:[],data:null};
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=t=>t?new Date(t).toLocaleString("en-GB",{timeZone:"Asia/Tokyo",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})+" JST":"Timestamp not supplied";
 function freshness(t){if(!t)return {label:"No timestamp",cls:"unknown"};const h=(Date.now()-new Date(t).getTime())/36e5;if(h<0)return {label:"Time check required",cls:"unknown"};return h<=8?{label:"Recent · "+Math.floor(h)+"h old",cls:"fresh"}:h<=24?{label:"Age · "+Math.floor(h)+"h",cls:"today"}:{label:"Stale · "+Math.floor(h/24)+"d old",cls:"stale"};}
 function render(){
  const q=$("p29Search").value.trim().toLowerCase(),pref=$("p29Prefecture").value,filter=$("p29Filter").value;
  const rows=state.rows.filter(r=>(!pref||r.prefecture===pref)&&(!q||(r.name+" "+r.prefecture).toLowerCase().includes(q))&&(filter==="all"||(filter==="snapshot"?r.feedStatus==="dated-public-snapshot":r.feedStatus!=="dated-public-snapshot")));
  const snapshots=state.rows.filter(r=>r.feedStatus==="dated-public-snapshot"),liftRows=snapshots.flatMap(r=>r.lifts||[]);
  $("p29Summary").innerHTML='<div><span>DIRECTORY RESORTS</span><b>'+state.rows.length+'</b></div><div><span>DATED SNAPSHOTS</span><b>'+snapshots.length+'</b></div><div><span>LIFT RECORDS</span><b>'+liftRows.length+'</b></div><div><span>UNKNOWN / SOURCE ONLY</span><b>'+ (state.rows.length-snapshots.length)+'</b></div>';
  $("p29Grid").innerHTML=rows.map(r=>{
   const snap=r.feedStatus==="dated-public-snapshot",fresh=freshness(r.asOf),stateLabel=({ "partially-open":"Partially open","temporarily-closed":"Temporarily closed","open":"Open","closed":"Closed" })[r.operationState]||"Unknown";
   const counts=(r.lifts||[]).reduce((a,x)=>(a[x[1]]=(a[x[1]]||0)+1,a),{});
   return '<article class="p29-card"><div class="p29-card-top"><span>'+esc(r.prefecture)+' · '+(snap?'DATED SNAPSHOT':'SOURCE LINK ONLY')+'</span><b class="p29-state p29-'+(snap?r.operationState:'unknown')+'">'+esc(stateLabel)+'</b></div><h3>'+esc(r.name)+'</h3><div class="p29-metrics"><div><span>REPORTED SNOW DEPTH</span><b>'+(r.snowDepthCm==null?'—':esc(r.snowDepthCm)+' cm')+'</b></div><div><span>REPORT TIMESTAMP</span><b>'+esc(fmt(r.asOf))+'</b></div></div><div class="p29-fresh p29-'+fresh.cls+'">'+esc(fresh.label)+'</div>'+(snap?'<div class="p29-lift-summary"><b>Lift records</b><span>'+ (counts.OPEN||0)+' open</span><span>'+(counts["STAND BY"]||0)+' stand by</span><span>'+(counts.CLOSED||0)+' closed</span></div><details class="p29-lift-details"><summary>View individual lift states ('+(r.lifts||[]).length+')</summary><ul>'+(r.lifts||[]).map(x=>'<li><span>'+esc(x[0])+'</span><b class="p29-lift-'+x[1].toLowerCase().replace(/ /g,"-")+'">'+esc(x[1])+'</b></li>').join("")+'</ul></details>':'<p class="p29-unknown">No dated operational feed has been imported for this resort. Current lift, run and snow-depth status: <strong>Unknown</strong>.</p>')+'<div class="p29-source"><span>Source: '+esc(r.sourceName)+'</span><a href="'+esc(r.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Open report / official site ↗</a></div></article>';
  }).join("")||'<div class="p29-empty">No resorts match these filters.</div>';
  $("p29Status").textContent="Showing "+rows.length+" of "+state.rows.length+" resort records. Snapshot age is calculated from the timestamp supplied by the source.";
 }
 async function init(){
  const section=$("phase29-operations");if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
  try{
   const [a,b]=await Promise.all([fetch("data/resort-operations.json",{cache:"no-store"}),fetch("data/resorts.json")]);if(!a.ok||!b.ok)throw new Error("Operations or resort data could not be loaded.");
   state.data=await a.json();state.resorts=await b.json();state.rows=state.data.resorts;
   [...new Set(state.rows.map(r=>r.prefecture))].sort().forEach(p=>{const o=document.createElement("option");o.value=p;o.textContent=p;$("p29Prefecture").append(o);});
   ["p29Search","p29Prefecture","p29Filter"].forEach(id=>$(id).addEventListener(id==="p29Search"?"input":"change",render));
   $("p29Refresh").addEventListener("click",async()=>{render();$("p29Status").textContent="Re-read the latest locally bundled snapshot. Open the operator link for live changes.";});
   render();
  }catch(e){$("p29Status").textContent="Operations dashboard could not load: "+e.message;}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();