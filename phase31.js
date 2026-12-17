/* Phase 31 — local crowd and lift-queue observation log */
(() => {
 "use strict";
 const $=id=>document.getElementById(id),KEY="cjsnow-phase31-crowd-v1",LEVEL={quiet:1,moderate:2,busy:3,"very-busy":4},LABEL={quiet:"Quiet",moderate:"Moderate",busy:"Busy","very-busy":"Very busy"};
 const state={resorts:[],records:[]};
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const read=()=>{try{const x=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(x)?x:[];}catch(_){return[];}};
 const write=()=>{try{localStorage.setItem(KEY,JSON.stringify(state.records.slice(-500)));return true;}catch(_){return false;}};
 const LEGACY_KEY="cjsnow-personal-mountain-notes-v1";
 function migrateLegacyNotes(){
  let legacy=[];try{const value=JSON.parse(localStorage.getItem(LEGACY_KEY)||"[]");if(Array.isArray(value))legacy=value;}catch(_){}
  if(!legacy.length)return 0;
  const seen=new Set(state.records.map(r=>r.id));let added=0;
  legacy.forEach(note=>{
   const resort=state.resorts.find(r=>r.id===note.resortId);if(!resort)return;
   const oldId=String(note.id||((note.timestamp||"unknown")+"-"+resort.id));
   const recordId="legacy-note:"+oldId;if(seen.has(recordId))return;
   const parsedTime=typeof note.timestamp==="number"?new Date(note.timestamp):new Date(note.timestamp||Date.now());
   const observedAt=Number.isNaN(parsedTime.getTime())?new Date().toISOString():parsedTime.toISOString();
   let crowd=String(note.crowd||"moderate").trim().toLowerCase().replace(/\s+/g,"-");
   if(crowd==="very busy")crowd="very-busy";if(!LEVEL[crowd])crowd="moderate";
   const rawQueue=note.queue,queueMinutes=rawQueue===null||rawQueue===undefined||rawQueue===""?null:Number(rawQueue);
   state.records.push({id:recordId,resortId:resort.id,crowd,snowFeel:String(note.snow||""),queueMinutes:Number.isFinite(queueMinutes)&&queueMinutes>=0&&queueMinutes<=240?queueMinutes:null,observedAt,note:String(note.note||"").slice(0,500),origin:"legacy-local"});
   seen.add(recordId);added++;
  });
  if(added){state.records=state.records.slice(-500);write();}
  return added;
 }
 const id=()=>window.crypto?.randomUUID?crypto.randomUUID():"r"+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
 function toLocalInput(date){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date).reduce((a,x)=>(a[x.type]=x.value,a),{});return parts.year+"-"+parts.month+"-"+parts.day+"T"+parts.hour+":"+parts.minute;}
 function format(t){const d=new Date(t);return Number.isNaN(d.getTime())?"Time unavailable":d.toLocaleString("en-GB",{timeZone:"Asia/Tokyo",day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})+" JST";}
 function currentRows(){const filter=$("p31Filter").value;return state.records.filter(r=>!filter||r.resortId===filter).sort((a,b)=>new Date(b.observedAt)-new Date(a.observedAt));}
 function render(){
  const rows=currentRows(),queues=rows.map(x=>x.queueMinutes).filter(Number.isFinite),avg=queues.length?queues.reduce((a,b)=>a+b,0)/queues.length:null,busy=rows.filter(x=>LEVEL[x.crowd]>=3).length;
  $("p31Summary").innerHTML='<div><span>REPORTS IN VIEW</span><b>'+rows.length+'</b></div><div><span>AVERAGE REPORTED QUEUE</span><b>'+(avg==null?"—":avg.toFixed(1)+" min")+'</b></div><div><span>BUSY / VERY BUSY</span><b>'+busy+'</b></div><div><span>ON THIS DEVICE</span><b>'+state.records.filter(x=>x.origin!=="imported").length+'</b></div>';
  const chart=rows.slice(0,14).reverse();if(!chart.length){$("p31Chart").innerHTML='<div class="p31-empty">No observations match this resort filter yet.</div>';}else{
   const max=Math.max(4,...chart.map(x=>x.queueMinutes||0)),W=900,H=190,L=38,B=34,slot=(W-L-12)/chart.length;
   const bars=chart.map((r,i)=>{const h=(LEVEL[r.crowd]||2)/4*105,x=L+i*slot+slot*.16,y=H-B-h;const q=r.queueMinutes==null?"":r.queueMinutes+" min";return '<rect x="'+x.toFixed(1)+'" y="'+y+'" width="'+(slot*.58).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3" fill="'+(FILL[r.crowd]||"#8bb0b6")+'"><title>'+esc(format(r.observedAt))+' · '+esc(LABEL[r.crowd])+' · '+esc(q)+'</title></rect><text x="'+(x+slot*.29).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle" font-size="9" fill="#73858e">'+esc(new Date(r.observedAt).toLocaleDateString("en-GB",{timeZone:"Asia/Tokyo",day:"2-digit",month:"2-digit"}))+'</text>';}).join("");
   $("p31Chart").innerHTML='<div class="p31-chart-legend"><span>■ Crowd-level bar</span><span>Queue minutes are shown in the report list</span></div><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Recent reported crowd level observations">'+[0,1,2,3,4].map(n=>'<line x1="'+L+'" y1="'+(H-B-n*26.25)+'" x2="'+(W-8)+'" y2="'+(H-B-n*26.25)+'" stroke="#e8eef0"/>').join("")+bars+'</svg><p>Bars show contributor-selected crowd category, not headcount. Most recent 14 reports are shown.</p>';
  }
  $("p31Records").innerHTML=rows.slice(0,40).map(r=>{const resort=state.resorts.find(x=>x.id===r.resortId);return '<article class="p31-record"><div><b>'+esc(resort?.name||r.resortId)+'</b><span>'+esc(format(r.observedAt))+(r.origin==="imported"?' · imported':' · local')+'</span></div><div class="p31-record-tags"><strong class="p31-level-'+esc(r.crowd)+'">'+esc(LABEL[r.crowd]||"Unknown")+'</strong><span>'+(r.queueMinutes==null?"Queue not entered":esc(r.queueMinutes)+" min queue")+(r.snowFeel?' · Snow: '+esc(r.snowFeel):"")+'</span></div>'+(r.note?'<p>'+esc(r.note)+'</p>':"")+'<button type="button" data-p31-delete="'+esc(r.id)+'">Delete</button></article>';}).join("")||'<div class="p31-empty">No saved reports yet.</div>';
  $("p31Records").querySelectorAll("[data-p31-delete]").forEach(b=>b.addEventListener("click",()=>{state.records=state.records.filter(x=>x.id!==b.dataset.p31Delete);write();render();}));
 }
 function save(){
  const resortId=$("p31Resort").value,crowd=$("p31Crowd").value,queueText=$("p31Queue").value.trim(),queue=queueText===""?null:Number(queueText),localTime=$("p31Time").value,observedAt=localTime?new Date(localTime).toISOString():new Date().toISOString();
  if(!state.resorts.some(x=>x.id===resortId)){$("p31Status").textContent="Select a resort.";return;}
  if(!LEVEL[crowd]){$("p31Status").textContent="Select a crowd category.";return;}
  if(queue!==null&&(!Number.isInteger(queue)||queue<0||queue>240)){$("p31Status").textContent="Queue must be a whole number from 0 to 240 minutes, or left blank.";return;}
  if(!Number.isFinite(new Date(observedAt).getTime())){$("p31Status").textContent="Enter a valid observation time.";return;}
  state.records.push({id:id(),resortId,crowd,snowFeel:$("p31SnowFeel").value,queueMinutes:queue,observedAt,note:$("p31Note").value.trim().slice(0,500),origin:"local"});
  state.records=state.records.slice(-500);const ok=write();$("p31Status").textContent=ok?"Observation saved on this device only.":"Browser storage is unavailable; this report may be lost when the page closes.";
  $("p31Queue").value="";$("p31Note").value="";$("p31Time").value=toLocalInput(new Date());render();
 }
 function downloadJson(){
  const payload={schema:"central-japan-snow-guide-crowd-reports",schemaVersion:1,exportedAt:new Date().toISOString(),privacy:"Visitor-submitted observations. Not verified or live.",records:state.records.map(({id,resortId,crowd,snowFeel,queueMinutes,observedAt,note})=>({id,resortId,crowd,snowFeel,queueMinutes,observedAt,note}))};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="central-japan-crowd-reports.json";a.click();URL.revokeObjectURL(url);
 }
 async function importJson(file){
  if(!file)return;try{
   const raw=JSON.parse(await file.text());if(raw.schema!=="central-japan-snow-guide-crowd-reports"||raw.schemaVersion!==1||!Array.isArray(raw.records))throw new Error("Unsupported report file.");
   const valid=raw.records.filter(r=>state.resorts.some(x=>x.id===r.resortId)&&LEVEL[r.crowd]&&Number.isFinite(new Date(r.observedAt).getTime())&&(r.queueMinutes==null||(Number.isInteger(r.queueMinutes)&&r.queueMinutes>=0&&r.queueMinutes<=240))&&typeof(r.note??"")==="string"&&(r.snowFeel==null||typeof r.snowFeel==="string"));
   const seen=new Set(state.records.map(x=>x.id));let added=0;
   valid.forEach(r=>{const key=String(r.id||id());if(seen.has(key))return;seen.add(key);state.records.push({id:key,resortId:r.resortId,crowd:r.crowd,snowFeel:String(r.snowFeel||""),queueMinutes:r.queueMinutes??null,observedAt:r.observedAt,note:String(r.note||"").slice(0,500),origin:"imported"});added++;});
   state.records=state.records.slice(-500);write();render();$("p31Status").textContent="Imported "+added+" new report(s). Imported observations are not independently verified.";
  }catch(e){$("p31Status").textContent="Could not import reports: "+e.message;}finally{$("p31Import").value="";}
 }
 async function init(){
  const section=$("phase31-crowd-log");if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
  try{state.resorts=await CJSnowData.resorts();state.records=read().filter(r=>state.resorts.some(x=>x.id===r.resortId)&&LEVEL[r.crowd]&&Number.isFinite(new Date(r.observedAt).getTime()));
   const migrated=migrateLegacyNotes();
   state.resorts.forEach(r=>{const opt=document.createElement("option");opt.value=r.id;opt.textContent=r.name+" — "+r.prefecture;$("p31Resort").append(opt);const f=opt.cloneNode(true);$("p31Filter").append(f);});
   $("p31Time").value=toLocalInput(new Date());if(migrated)$("p31Status").textContent="Migrated "+migrated+" older private mountain note(s) into this combined local journal. Original local notes remain as a backup."; $("p31Filter").addEventListener("change",render);$("p31Save").addEventListener("click",save);$("p31Export").addEventListener("click",downloadJson);$("p31Import").addEventListener("change",e=>importJson(e.target.files?.[0]));render();
  }catch(e){$("p31Status").textContent="Observation log could not start: "+e.message;}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();