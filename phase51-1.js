/* YUKITERRA JAPAN — Phase 51.1 resort profile visual completion */
(() => {
  "use strict";
  const params=new URLSearchParams(location.search);
  if(params.get("page")!=="resort")return;
  const $=(selector,root=document)=>root.querySelector(selector);
  const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  function fixHero(){
    const hero=$(".profile-hero"),img=$("#profileHeroImage");
    if(!hero||!img||img.dataset.p511Bound)return;
    img.dataset.p511Bound="1";
    let heroResolved=false;
    const revealHero=()=>{if(heroResolved)return;heroResolved=true;hero.classList.add("p511-hero-photo-ready");};
    const failHero=()=>{if(heroResolved)return;heroResolved=true;hero.classList.add("p511-hero-no-photo");img.hidden=true;const credit=$("#profileHeroCredit");if(credit)credit.textContent="Illustrative winter mountain photograph";};
    img.addEventListener("load",revealHero,{once:true});
    const heroFallbackTimer=window.setTimeout(()=>{if(!img.complete||img.naturalWidth===0)failHero();},4500);
    img.addEventListener("load",()=>window.clearTimeout(heroFallbackTimer),{once:true});
    const resortId=params.get("id")||params.get("resort")||"";
    img.addEventListener("error",()=>{
      if(!img.dataset.p511FallbackTried&&resortId){
        img.dataset.p511FallbackTried="1";
        img.src="./assets/resort-mini/"+encodeURIComponent(resortId)+".webp";
        return;
      }
      failHero();
    });
    if(img.complete&&img.naturalWidth===0)img.dispatchEvent(new Event("error"));
    else if(img.complete&&img.naturalWidth>0)revealHero();
  }
  function enhanceTerrain(){
    const section=$("#profile-mountain");
    const grid=$(".profile-stat-grid",section);
    if(!section||!grid||section.dataset.p511Terrain)return;
    section.dataset.p511Terrain="true";
    section.classList.add("p511-terrain-section");
    const cards=[...grid.querySelectorAll(".profile-stat-card")];
    const get=(label)=>{const item=cards.find(card=>(card.querySelector("span")?.textContent||"").toLowerCase().includes(label));return item?.querySelector("b")?.textContent||"";};
    const facts=[
      ["SUMMIT",get("summit elevation")],
      ["VERTICAL DROP",get("vertical drop")],
      ["COURSES",get("ski courses")],
      ["LIFTS",get("lifts")]
    ].filter(item=>item[1]&&item[1]!=="Not recorded");
    const panel=document.createElement("div");
    panel.className="p511-terrain-visual";
    panel.setAttribute("aria-label","Topographic-style summary of recorded mountain statistics");
    panel.innerHTML='<div class="p511-terrain-art" aria-hidden="true"><svg viewBox="0 0 640 220" preserveAspectRatio="xMidYMid slice"><path d="M-20 180 C75 105 110 205 190 118 S315 25 390 105 525 185 660 55"/><path d="M-20 200 C70 125 125 225 205 138 S320 45 405 125 530 205 660 75"/><path d="M-20 150 C65 75 120 175 180 88 S300 -5 375 75 510 155 660 25"/><path d="M-20 125 C60 50 115 150 165 63 S285 -30 360 50 495 130 660 0"/><path d="M-20 220 C90 145 145 245 225 158 S340 65 425 145 550 225 660 95"/></svg><span>TOPOGRAPHIC PROFILE</span></div><div class="p511-terrain-summary"><span class="profile-section-kicker">MOUNTAIN DATA · RECORDED FIGURES</span><div class="p511-terrain-facts">'+(facts.length?facts.map(([label,value])=>'<div><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>').join(""):'<p>Mountain measurements have not yet been recorded for this destination.</p>')+'</div><p>Illustrative contour artwork only. Statistics below retain their original source and reference-season notes.</p></div>';
    grid.insertAdjacentElement("beforebegin",panel);
    if(!cards.length)grid.classList.add("p511-empty-stats");
  }
  function polishCameras(){
    const section=$("#profile-cameras");
    if(!section||section.dataset.p511Cameras)return;
    section.dataset.p511Cameras="true";
    section.classList.add("p511-camera-section");
    section.querySelectorAll(".profile-webcam-preview,.profile-camera-preview").forEach(preview=>{
      preview.addEventListener("error",()=>preview.classList.add("p511-preview-unavailable"),{once:true});
      if(preview.tagName==="IMG"&&preview.complete&&preview.naturalWidth===0)preview.classList.add("p511-preview-unavailable");
    });
    const grid=$(".profile-camera-grid",section);
    if(grid&&!grid.children.length)grid.innerHTML='<div class="p511-camera-empty"><span>LIVE CAMERA DIRECTORY</span><b>No verified camera preview is listed for this resort.</b><p>Check the official resort website for current mountain views and camera availability.</p></div>';
  }
  function run(){
    const mount=$("#profileMount");
    if(!mount||!$("#profilePageTitle"))return;
    fixHero();enhanceTerrain();polishCameras();
  }
  function start(){
    const mount=$("#profileMount");
    if(!mount)return;
    const observer=new MutationObserver(run);
    observer.observe(mount,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
    run();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();