/* Phase 32 — multi-day itinerary builder */
(() => {
 "use strict";
 const $=id=>document.getElementById(id),KEY="cjsnow-phase32-itinerary-v1";
 const state={resorts:[],season:{},days:[],loaded:false};
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const jstDate=d=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);
 function dateOffset(start,n){const d=new Date(start+"T12:00:00+09:00");d.setUTCDate(d.getUTCDate()+n);return jstDate(d);}
 const yen=n=>"¥"+Math.round(n).toLocaleString("ja-JP");
 function setStatus(s){$("p32Status").textContent=s;}
 function pricesFor(id){const p=state.season.records?.[id]?.ticketCounter;if(!p||p.season!=="2026-27"||p.status!=="current-season-reference")return null;return p;}
 function snapshotFromControls(){
  return {startDate:$("p32StartDate").value,dayCount:Number($("p32DayCount").value),origin:$("p32Origin").value.trim(),adults:Number($("p32Adults").value),children:Number($("p32Children").value),seniors:Number($("p32Seniors").value)};
 }
 function makeDays(config,existing=[]){
  state.days=Array.from({length:config.dayCount},(_,i)=>({date:dateOffset(config.startDate,i),resortId:existing[i]?.resortId||"",overnight:existing[i]?.overnight||"",notes:existing[i]?.notes||""}));
  renderDays();
 }
 function renderDays(){
  const resorts=state.resorts;
  $("p32Days").innerHTML=state.days.map((d,i)=>'<article class="p32-day" data-p32-day="'+i+'"><div class="p32-day-head"><span>DAY '+(i+1)+'</span><b>'+esc(d.date)+'</b></div><div class="p32-day-fields"><label>Destination resort <select data-p32-resort="'+i+'"><option value="">Choose a resort</option>'+resorts.map(r=>'<option value="'+esc(r.id)+'" '+(r.id===d.resortId?'selected':'')+'>'+esc(r.name)+' — '+esc(r.prefecture)+'</option>').join("")+'</select></label><label>Overnight stay / area <input type="text" data-p32-overnight="'+i+'" value="'+esc(d.overnight)+'" maxlength="120" placeholder="Optional — add your own accommodation"></label><label class="p32-note">Day notes <textarea data-p32-notes="'+i+'" rows="2" maxlength="400" placeholder="Lift opening, meeting point, plans…">'+esc(d.notes)+'</textarea></label></div><div class="p32-day-actions"><span data-p32-price="'+i+'">Select a resort to see known ticket benchmarks.</span><a data-p32-route="'+i+'" href="#" target="_blank" rel="noopener" hidden>Open directions in Google Maps ↗</a></div></article>').join("");
  $("p32Days").querySelectorAll("[data-p32-resort],[data-p32-overnight],[data-p32-notes]").forEach(el=>el.addEventListener("change",collect));
  $("p32Days").querySelectorAll("[data-p32-overnight],[data-p32-notes]").forEach(el=>el.addEventListener("input",collect));
  collect();
 }
 function collect(){
  state.days=state.days.map((d,i)=>({...d,resortId:$("p32Days").querySelector('[data-p32-resort="'+i+'"]').value,overnight:$("p32Days").querySelector('[data-p32-overnight="'+i+'"]').value.trim(),notes:$("p32Days").querySelector('[data-p32-notes="'+i+'"]').value.trim()}));
  calculate();
 }
 function calculate(){
  const cfg=snapshotFromControls();let known=0,unknownDays=0,covered=0;
  state.days.forEach((d,i)=>{
   const resort=state.resorts.find(r=>r.id===d.resortId),p=pricesFor(d.resortId),line=$("p32Days").querySelector('[data-p32-price="'+i+'"]'),link=$("p32Days").querySelector('[data-p32-route="'+i+'"]');
   if(!resort){line.textContent="Choose a resort to calculate known ticket costs.";link.hidden=true;return;}
   let subtotal=0,missing=[];
   for(const [label,count,key] of [["adult",cfg.adults,"adult"],["child",cfg.children,"child"],["senior",cfg.seniors,"senior"]]){
    if(count<=0)continue;
    const price=p?.[key];
    if(price==null||!Number.isFinite(Number(price)))missing.push(label);else subtotal+=Number(price)*count;
   }
   const people=cfg.adults+cfg.children+cfg.seniors;
   if(people===0)missing.push("group size");
   if(p&&missing.length===0){known+=subtotal;covered++;line.textContent="Known 2026–27 ticket benchmark: "+yen(subtotal);}
   else{unknownDays++;line.textContent=(p?"Partial benchmark: ":"Ticket benchmark unknown. ")+(subtotal?yen(subtotal)+" known subtotal; ":"")+(missing.length?"missing "+missing.join(", "):"no current-season price record");}
   const origin=i===0?cfg.origin:(state.resorts.find(r=>r.id===state.days[i-1]?.resortId)?.name||cfg.origin);
   const destination=[resort.name,resort.area,resort.prefecture,"Japan"].filter(Boolean).join(", ");
   const url="https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(destination)+"&travelmode=driving"+(origin?"&origin="+encodeURIComponent(origin):"");
   link.href=url;link.hidden=false;
  });
  $("p32Results").innerHTML='<div><span>PLANNED SKI DAYS</span><b>'+state.days.length+'</b></div><div><span>KNOWN TICKET SUBTOTAL</span><b>'+yen(known)+'</b></div><div><span>FULLY PRICED DAYS</span><b>'+covered+' / '+state.days.length+'</b></div><div><span>PRICE-UNKNOWN DAYS</span><b>'+unknownDays+'</b></div><p>Known subtotal only. Unknown ticket components are excluded, not treated as ¥0. Estimates use the 2026–27 adult / child / senior counter-price reference for each selected resort.</p>';
 }
 function validateConfig(c){return c.startDate&&Number.isInteger(c.dayCount)&&c.dayCount>=1&&c.dayCount<=14&&[c.adults,c.children,c.seniors].every(n=>Number.isInteger(n)&&n>=0&&n<=20)&&c.adults+c.children+c.seniors>0;}
 function savePlan(){
  collect();const config=snapshotFromControls();if(!validateConfig(config)){setStatus("Enter a valid start date, 1–14 days and at least one traveller (0–20 in each group).");return;}
  if(state.days.some(d=>!state.resorts.some(r=>r.id===d.resortId))){setStatus("Choose a resort for every planned ski day before saving.");return;}
  const plan={schema:"central-japan-snow-guide-itinerary",schemaVersion:1,savedAt:new Date().toISOString(),config,days:state.days};
  try{localStorage.setItem(KEY,JSON.stringify(plan));setStatus("Itinerary saved on this device. It has not been uploaded or shared.");}catch(e){setStatus("Could not save in browser storage: "+e.message);}
 }
 function loadPlan(){
  try{const raw=JSON.parse(localStorage.getItem(KEY)||"null");if(!raw||raw.schema!=="central-japan-snow-guide-itinerary"||raw.schemaVersion!==1||!validateConfig(raw.config)||!Array.isArray(raw.days))throw new Error("No valid saved itinerary was found on this device.");
   $("p32StartDate").value=raw.config.startDate;$("p32DayCount").value=String(raw.config.dayCount);$("p32Origin").value=raw.config.origin;$("p32Adults").value=raw.config.adults;$("p32Children").value=raw.config.children;$("p32Seniors").value=raw.config.seniors;makeDays(raw.config,raw.days);setStatus("Saved itinerary loaded from this browser.");
  }catch(e){setStatus(e.message);}
 }
 function exportPlan(){
  collect();const config=snapshotFromControls();if(!validateConfig(config)){setStatus("Build a valid itinerary before exporting.");return;}
  const payload={schema:"central-japan-snow-guide-itinerary",schemaVersion:1,exportedAt:new Date().toISOString(),config,days:state.days};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="central-japan-ski-itinerary.json";a.click();URL.revokeObjectURL(url);setStatus("Itinerary JSON exported to your device.");
 }
 async function init(){
  const section=$("phase32-itinerary");if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
  try{
   const [r,s]=await Promise.all([fetch("data/resorts.json"),fetch("data/resort-season.json")]);if(!r.ok||!s.ok)throw new Error("Resort or seasonal ticket data could not be loaded.");
   state.resorts=await r.json();state.season=await s.json();$("p32StartDate").value=jstDate(new Date());
   $("p32Build").addEventListener("click",()=>{const c=snapshotFromControls();if(!validateConfig(c)){setStatus("Enter a valid start date, 1–14 days and at least one traveller.");return;}makeDays(c);setStatus("Day plan created. Choose a resort for each day.");});
   $("p32Load").addEventListener("click",loadPlan);$("p32Save").addEventListener("click",savePlan);$("p32Export").addEventListener("click",exportPlan);$("p32Print").addEventListener("click",()=>window.print());
   ["p32Adults","p32Children","p32Seniors"].forEach(id=>$(id).addEventListener("input",calculate));
   makeDays({startDate:$("p32StartDate").value,dayCount:3,origin:"",adults:1,children:0,seniors:0});
   const saved=localStorage.getItem(KEY);if(saved)loadPlan();
  }catch(e){setStatus("Itinerary builder could not start: "+e.message);}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();