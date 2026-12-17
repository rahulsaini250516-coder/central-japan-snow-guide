/* Phase 30 — historical snow reanalysis charts */
(() => {
 "use strict";
 const $=id=>document.getElementById(id),API="https://archive-api.open-meteo.com/v1/archive";
 const state={resorts:[],rows:[],busy:false};
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const num=(v,d=1)=>Number.isFinite(v)?v.toFixed(d):"—";
 const yenless=v=>Number(v).toLocaleString("en-US");
 function jstDate(date){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);}
 function shiftDate(date,days){const d=new Date(date.getTime());d.setUTCDate(d.getUTCDate()+days);return d;}
 function draw(rows){
  if(!rows.length){$("p30Chart").innerHTML='<div class="p30-empty">No valid historical snow data was returned for this period.</div>';return;}
  const W=960,H=330,L=48,R=48,T=18,B=48,iw=W-L-R,ih=H-T-B,n=rows.length,slot=iw/n,maxS=Math.max(1,...rows.map(r=>r.snow||0)),depths=rows.map(r=>r.depth).filter(Number.isFinite),maxD=Math.max(1,...depths);
  const barW=Math.max(2,Math.min(16,slot*.62));
  let bars="",labels="",linePts=[];
  rows.forEach((r,i)=>{
   const x=L+i*slot+(slot-barW)/2,h=(r.snow||0)/maxS*ih,y=T+ih-h;
   bars+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+barW.toFixed(1)+'" height="'+Math.max(0,h).toFixed(1)+'" rx="1" fill="#7ba9bd"><title>'+esc(r.date)+': '+num(r.snow)+' cm snowfall</title></rect>';
   if(Number.isFinite(r.depth))linePts.push((L+i*slot+slot/2).toFixed(1)+","+(T+ih-(r.depth/maxD)*ih).toFixed(1));
   const every=Math.max(1,Math.ceil(n/12));
   if(i%every===0||i===n-1)labels+='<text x="'+(L+i*slot+slot/2).toFixed(1)+'" y="'+(H-17)+'" text-anchor="middle" fill="#718691" font-size="10">'+esc(r.date.slice(5))+'</text>';
  });
  const path=linePts.length>1?'<polyline points="'+linePts.join(" ")+'" fill="none" stroke="#df8054" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':"";
  const grid=[0,.25,.5,.75,1].map(p=>'<line x1="'+L+'" y1="'+(T+ih*(1-p)).toFixed(1)+'" x2="'+(W-R)+'" y2="'+(T+ih*(1-p)).toFixed(1)+'" stroke="#e5edef"/><text x="'+(L-9)+'" y="'+(T+ih*(1-p)+4).toFixed(1)+'" text-anchor="end" fill="#7a8b93" font-size="10">'+num(maxS*p,0)+'</text><text x="'+(W-R+9)+'" y="'+(T+ih*(1-p)+4).toFixed(1)+'" fill="#a16b4f" font-size="10">'+num(maxD*p,0)+'</text>').join("");
  $("p30Chart").innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Daily snowfall bars and daily model snow depth line">'+grid+bars+path+labels+'</svg><div class="p30-axis-note"><span>Left axis: daily snowfall cm</span><span>Right axis: model snow depth cm</span></div>';
 }
 function render(rows){
  state.rows=rows;
  const valid=rows.filter(r=>Number.isFinite(r.snow)),depth=rows.filter(r=>Number.isFinite(r.depth));
  const sum=valid.reduce((a,r)=>a+r.snow,0),peak=valid.reduce((a,r)=>Math.max(a,r.snow),0),last=depth.length?depth[depth.length-1].depth:null;
  $("p30Summary").innerHTML='<div><span>TOTAL SNOWFALL IN PERIOD</span><b>'+num(sum)+' cm</b></div><div><span>PEAK DAILY SNOWFALL</span><b>'+num(peak)+' cm</b></div><div><span>LATEST MODEL DEPTH</span><b>'+(last==null?'—':num(last)+' cm')+'</b></div><div><span>DAILY RECORDS</span><b>'+rows.length+'</b></div>';
  const resort=state.resorts.find(r=>r.id===$("p30Resort").value);$("p30ChartTitle").textContent=(resort?resort.name:"Resort")+" · daily snow history";
  draw(rows);
  $("p30Rows").innerHTML=rows.slice(-14).reverse().map(r=>'<tr><td>'+esc(r.date)+'</td><td>'+num(r.snow)+'</td><td>'+(r.depth==null?'—':num(r.depth))+'</td></tr>').join("")||'<tr><td colspan="3">No daily observations available.</td></tr>';
  $("p30Csv").disabled=!rows.length;
 }
 async function load(){
  if(state.busy)return;const resort=state.resorts.find(r=>r.id===$("p30Resort").value);if(!resort)return;
  state.busy=true;$("p30Load").disabled=true;$("p30Status").textContent="Loading historical reanalysis for "+resort.name+"…";$("p30Csv").disabled=true;
  try{
   const days=Number($("p30Days").value),end=shiftDate(new Date(),-5),start=shiftDate(end,-(days-1));
   const params=new URLSearchParams({latitude:String(resort.lat),longitude:String(resort.lng),start_date:jstDate(start),end_date:jstDate(end),hourly:"snowfall,snow_depth",timezone:"Asia/Tokyo"});
   const response=await fetch(API+"?"+params.toString(),{cache:"no-store"});if(!response.ok)throw new Error("Historical archive returned HTTP "+response.status);
   const data=await response.json();if(!data.hourly||!Array.isArray(data.hourly.time))throw new Error("No hourly historical values were returned.");
   const buckets=new Map();
   data.hourly.time.forEach((time,i)=>{
    const day=time.slice(0,10);if(!buckets.has(day))buckets.set(day,{date:day,snow:0,depth:null,hasSnow:false});
    const row=buckets.get(day),snowRaw=data.hourly.snowfall?.[i],depthRaw=data.hourly.snow_depth?.[i];
    const snow=snowRaw!==null&&snowRaw!==undefined&&Number.isFinite(Number(snowRaw))?Number(snowRaw):null;
    const depth=depthRaw!==null&&depthRaw!==undefined&&Number.isFinite(Number(depthRaw))?Number(depthRaw):null;
    if(snow!==null){row.snow+=snow;row.hasSnow=true;}
    if(depth!==null)row.depth=depth*100;
   });
   const rows=[...buckets.values()].map(r=>({...r,snow:r.hasSnow?r.snow:null}));render(rows);
   $("p30Status").textContent="Loaded "+rows.length+" daily records for "+resort.name+" ("+(rows[0]?.date||"—")+" to "+(rows[rows.length-1]?.date||"—")+") using "+(data.generationtime_ms??"")+" ms API response time. The archive end date is held five days back to reduce incomplete recent records.";
  }catch(e){$("p30Summary").innerHTML="";$("p30Chart").innerHTML='<div class="p30-empty">Unable to load historical data.</div>';$("p30Rows").innerHTML='<tr><td colspan="3">Data unavailable.</td></tr>';$("p30Status").textContent="Historical snow data could not be loaded: "+e.message;}
  finally{state.busy=false;$("p30Load").disabled=false;}
 }
 function exportCsv(){
  if(!state.rows.length)return;const rows=[["date_jst","daily_snowfall_cm_reanalysis","snow_depth_cm_reanalysis"],...state.rows.map(r=>[r.date,r.snow==null?"":r.snow.toFixed(2),r.depth==null?"":r.depth.toFixed(1)])];
  const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="central-japan-snow-history-"+$("p30Resort").value+".csv";a.click();URL.revokeObjectURL(url);
 }
 async function init(){
  const section=$("phase30-snow-history");if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
  try{const r=await fetch("data/resorts.json");if(!r.ok)throw new Error("Resort directory unavailable.");state.resorts=await r.json();
   state.resorts.forEach(x=>{const o=document.createElement("option");o.value=x.id;o.textContent=x.name+" — "+x.prefecture;$("p30Resort").append(o);});
   $("p30Resort").value=state.resorts.find(x=>x.prefecture==="Toyama")?.id||state.resorts[0]?.id||"";
   $("p30Load").addEventListener("click",load);$("p30Resort").addEventListener("change",load);$("p30Days").addEventListener("change",load);$("p30Csv").addEventListener("click",exportCsv);await load();
  }catch(e){$("p30Status").textContent="Historical snow page could not start: "+e.message;}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();