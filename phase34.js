/* Phase 34 — site-wide motion, image credit, map filters and dated card observations */
(() => {
 "use strict";
 const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
 const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false;
 function revealNodes(root=document){
  if(reduced)return;
  const targets=[];
  if(root.matches?.("main>section:not(.hero),.resort-card,.home-tool-card,.region-card,.source-card,.phase20-card,.phase25-card,.p29-card,.p30-chart-card,.p31-record,.p32-day,.p33-card,.profile-panel,.profile-stat-card"))targets.push(root);
  targets.push(...$$("main>section:not(.hero),.resort-card,.home-tool-card,.region-card,.source-card,.phase20-card,.phase25-card,.p29-card,.p30-chart-card,.p31-record,.p32-day,.p33-card,.profile-panel,.profile-stat-card",root));
  const unique=[...new Set(targets)].filter(el=>!el.classList.contains("p34-reveal")&&!el.closest("[hidden]")&&getComputedStyle(el).display!=="none");
  if(!unique.length)return;
  if(!("IntersectionObserver" in window)){unique.forEach(el=>el.classList.add("p34-visible"));return;}
  unique.forEach((el,i)=>{el.classList.add("p34-reveal");if(i%5)el.classList.add("p34-delay-"+Math.min(4,i%5));observer.observe(el);});
 }
 const observer="IntersectionObserver" in window?new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("p34-visible");observer.unobserve(e.target);}}),{rootMargin:"0px 0px -7% 0px",threshold:.07}):null;
 function heroCredit(slide){
  const root=$("#heroPhotoCredit"),figure=slide||$(".hero-slide.is-active");if(!root||!figure)return;
  const failed=figure.dataset.photoFailed==="true";
  if(failed){root.textContent="Illustrative local backup image · original photograph did not load";return;}
  const author=figure.dataset.photoAuthor||"Photo contributor",source=figure.dataset.photoSource||"#",license=figure.dataset.photoLicense||"Image source",licenseUrl=figure.dataset.photoLicenseUrl||source;
  root.innerHTML='Photo: <a href="'+escapeHTML(source)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(author)+'</a> · <a href="'+escapeHTML(licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(license)+'</a>';
 }
 function setupHero(){
  const hero=$("#hero");if(!hero)return;
  $$(".hero-slide img[data-fallback-src]",hero).forEach(img=>{
   const fallback=()=>{
    if(img.dataset.p34Failed)return;img.dataset.p34Failed="1";
    const slide=img.closest(".hero-slide");if(slide)slide.dataset.photoFailed="true";
    img.src=img.dataset.fallbackSrc;img.alt="Illustrative winter scene; destination photograph unavailable.";
    heroCredit(slide);
   };
   img.addEventListener("error",fallback,{once:true});
   if(img.complete&&img.naturalWidth===0)fallback();
  });
  const update=()=>heroCredit($(".hero-slide.is-active",hero));
  update();
  const slides=$("#heroSlides",hero);if(slides&&"MutationObserver" in window)new MutationObserver(update).observe(slides,{subtree:true,attributes:true,attributeFilter:["class","aria-hidden"]});
  ["heroPrev","heroNext","heroPause","heroDots"].forEach(id=>$("#"+id)?.addEventListener("click",()=>requestAnimationFrame(update)));
 }
 function setupMapFilter(resorts){
  const select=$("#p34MapPrefecture"),count=$("#p34MapCount");if(!select)return;
  [...new Set(resorts.map(r=>r.prefecture).filter(Boolean))].sort().forEach(pref=>{const o=document.createElement("option");o.value=pref;o.textContent=pref;select.append(o);});
  const apply=()=>{
   const pref=select.value;let visible=0;
   if(typeof state!=="undefined"&&state.markers&&state.map){
    state.markers.forEach((marker,id)=>{
     const r=resorts.find(x=>x.id===id),show=!pref||r?.prefecture===pref;
     if(show){if(!state.map.hasLayer(marker))marker.addTo(state.map);visible++;}else if(state.map.hasLayer(marker))state.map.removeLayer(marker);
    });
   }else visible=resorts.filter(r=>!pref||r.prefecture===pref).length;
   if(count)count.textContent=(pref||"All prefectures")+" · "+visible+" resorts";
  };
  select.addEventListener("change",apply);
  const wait=new MutationObserver(()=>{if(typeof state!=="undefined"&&state.map){apply();wait.disconnect();}});
  wait.observe($("#resortMap"),{childList:true,subtree:true});
  apply();
 }
 async function setupOperationsCards(){
  try{
   const [response,resortResponse]=await Promise.all([
    fetch("data/resort-operations.json",{cache:"no-store"}),
    fetch("data/resorts.json")
   ]);
   if(!response.ok||!resortResponse.ok)return;
   const [data,resortList]=await Promise.all([response.json(),resortResponse.json()]);
   const rows=new Map((data.resorts||[]).map(r=>[r.id,r]));
   const resorts=new Map((resortList||[]).map(r=>[r.id,r]));
   const decorate=card=>{
    const id=card.dataset.resortId,r=rows.get(id),directory=resorts.get(id);
    if(!id||card.querySelector(".p34-card-report"))return;
    const body=$(".card-body",card),place=$(".card-location",body);if(!body||!place)return;
    const report=document.createElement("div");report.className="p34-card-report";
    if(r?.feedStatus==="dated-public-snapshot"){
     const stateLabel=({"partially-open":"Partially open","temporarily-closed":"Temporarily closed","open":"Open","closed":"Closed"})[r.operationState]||"Unknown";
     const date=r.asOf?new Date(r.asOf):null;
     const dateLabel=date&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Tokyo",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}).format(date)+" JST":"Time not supplied";
     const age=date?(Date.now()-date.getTime())/36e5:Infinity;
     const ageLabel=age<0?"Check report time":age<8?"Recent snapshot":age<24?"Earlier today":"Older snapshot";
     report.innerHTML='<strong>'+escapeHTML(stateLabel)+'</strong><span>Operator snapshot</span>'+(r.snowDepthCm==null?"":'<span class="p34-report-depth">Reported snow '+escapeHTML(r.snowDepthCm)+' cm</span>')+'<span class="p34-report-age">'+escapeHTML(ageLabel)+' · '+escapeHTML(dateLabel)+'</span><a href="'+escapeHTML(r.sourceUrl||"#")+'" target="_blank" rel="noopener noreferrer">Source ↗</a>';
    }else{
     const source=(r?.sourceUrl&&r.sourceUrl!=="#"?r.sourceUrl:directory?.official)||"#";
     report.innerHTML='<strong class="p34-report-unknown">Status unknown</strong><span>No dated operations snapshot in this guide</span><a href="'+escapeHTML(source)+'" target="_blank" rel="noopener noreferrer">Official resort source ↗</a>';
    }
    place.insertAdjacentElement("afterend",report);
   };
   const grid=$("#resortGrid");if(!grid)return;
   $$(".resort-card[data-resort-id]",grid).forEach(decorate);
   if("MutationObserver" in window)new MutationObserver(records=>records.forEach(rec=>rec.addedNodes.forEach(node=>{if(node.nodeType!==1)return;if(node.matches?.(".resort-card"))decorate(node);$$(".resort-card",node).forEach(decorate);}))).observe(grid,{childList:true});
  }catch(error){console.warn("Phase 34 dated resort card notes could not load:",error);}
 }
 function setupMediaCredits(){
  $$("[data-p34-credit]").forEach(node=>{
   if(node.dataset.p34Credited==="true")return;node.dataset.p34Credited="true";
   const author=node.dataset.p34Author||"Photo contributor",source=node.dataset.p34Source||"#",license=node.dataset.p34License||"Source",licenseUrl=node.dataset.p34LicenseUrl||source;
   const credit=document.createElement("span");credit.className="p34-image-credit";
   credit.innerHTML='Photo: <a href="'+escapeHTML(source)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(author)+'</a> · <a href="'+escapeHTML(licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(license)+'</a>';
   if(node.tagName==="IMG"){node.insertAdjacentElement("afterend",credit);}else{node.append(credit);}
  });
 }
 function init(){
  setupHero();revealNodes();setupMediaCredits();
  const map=document.querySelector("#resortMap");
  fetch("data/resorts.json").then(r=>r.ok?r.json():[]).then(resorts=>{if(Array.isArray(resorts)&&resorts.length)setupMapFilter(resorts);}).catch(()=>{});
  setupOperationsCards();
  if("MutationObserver" in window){
   const mo=new MutationObserver(records=>records.forEach(rec=>rec.addedNodes.forEach(node=>{if(node.nodeType!==1)return;revealNodes(node);setupMediaCredits();})));
   mo.observe(document.body,{childList:true,subtree:true});
  }
  window.addEventListener("pageshow",()=>{heroCredit();},{passive:true});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();