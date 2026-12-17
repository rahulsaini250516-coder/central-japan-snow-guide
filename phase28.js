/* Phase 28 — in-browser responsive and accessibility QA panel */
(() => {
  "use strict";
  const $=id=>document.getElementById(id),KEY="cjsnow-phase28-manual-qa-v1";
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ROUTES=["home","activities","resorts","resort","snow-report","snow-intelligence","live-conditions","nearby-guide","trip-budget","mountain-notes","lift-status","trail-maps","map","compare","webcams","road-cameras","costs","trip-planner","smart-trip-planner","live-resort-conditions","winter-road-planner","snow-alerts","mobile-quality-audit","live-operations","snow-history","crowd-reports","itinerary-builder","resort-rankings","checklist","favourites"];
  const checks=[];
  function add(name,status,detail){checks.push({name,status,detail});}
  function manualRead(){try{const v=JSON.parse(localStorage.getItem(KEY)||"{}");return v&&typeof v==="object"?v:{};}catch(_){return {};}}
  function manualWrite(v){try{localStorage.setItem(KEY,JSON.stringify(v));return true;}catch(_){return false;}}
  function setManual(){
    const data=manualRead(),inputs=[...document.querySelectorAll("[data-p28-manual]")],done=inputs.filter(i=>data[i.dataset.p28Manual]).length;
    inputs.forEach(i=>i.checked=!!data[i.dataset.p28Manual]);
    $("p28ManualProgress").textContent=done+" of "+inputs.length+" completed on this device";
  }
  function responsiveLabel(w){return w<=430?"Small phone":w<=700?"Phone / small tablet":w<=1000?"Tablet / compact desktop":"Desktop";}
  function inspect(){
    checks.length=0;
    const width=document.documentElement.clientWidth||window.innerWidth,height=window.innerHeight;
    $("p28Viewport").textContent=width+" × "+height+" px · "+responsiveLabel(width);
    const rootWidth=document.documentElement.scrollWidth;
    const overflow=rootWidth>width+1;
    const candidates=[...document.querySelectorAll("body *")].filter(el=>{
      if(el.closest("[hidden]")||getComputedStyle(el).display==="none")return false;
      const r=el.getBoundingClientRect();return r.width>0&&r.right>width+2;
    }).slice(0,6).map(el=>el.id?"#"+el.id:el.className&&typeof el.className==="string"?"."+el.className.trim().split(/\s+/).slice(0,2).join("."):el.tagName.toLowerCase());
    add("Horizontal overflow",overflow?"warning":"pass",overflow?"Document width "+rootWidth+" px exceeds viewport "+width+" px. Elements: "+(candidates.join(", ")||"not identified"):"No document-level horizontal overflow detected at this viewport.");
    const viewport=document.querySelector('meta[name="viewport"]');
    add("Viewport meta",viewport&&/width=device-width/.test(viewport.content)?"pass":"fail",viewport?viewport.content:"Viewport meta tag is missing.");
    const ids=[...document.querySelectorAll("[id]")].map(x=>x.id),dups=[...new Set(ids.filter((x,i)=>ids.indexOf(x)!==i))];
    add("Unique HTML IDs",dups.length?"fail":"pass",dups.length?"Duplicate IDs: "+dups.slice(0,8).join(", "):"No duplicate IDs found in the current document.");
    const images=[...document.images],missingAlt=images.filter(img=>!img.hasAttribute("alt"));
    const broken=images.filter(img=>img.complete&&img.currentSrc&&img.naturalWidth===0);
    add("Image text alternatives",missingAlt.length?"warning":"pass",missingAlt.length?missingAlt.length+" image(s) do not have an alt attribute.":images.length+" image(s) all include an alt attribute, including empty alt for decorative images.");
    add("Loaded image integrity",broken.length?"warning":"pass",broken.length?broken.length+" loaded image(s) failed in this browser: "+broken.slice(0,5).map(i=>i.currentSrc.split("/").pop()).join(", "):"No completed image load failures detected among "+images.filter(i=>i.complete&&i.currentSrc).length+" loaded images.");
    const controls=[...document.querySelectorAll("button,input,select,textarea")].filter(el=>!el.disabled&&el.type!=="hidden");
    const unlabeled=controls.filter(el=>{
      if(el.getAttribute("aria-label")||el.getAttribute("aria-labelledby")||el.title)return false;
      if(el.tagName==="BUTTON")return !(el.innerText||el.textContent||"").trim();
      return !(el.labels&&el.labels.length);
    });
    add("Form/control labels",unlabeled.length?"warning":"pass",unlabeled.length?unlabeled.length+" visible control(s) have no detectable label: "+unlabeled.slice(0,7).map(x=>x.id||x.tagName.toLowerCase()).join(", "):controls.length+" visible controls have a detectable label or accessible name.");
    const unnamedLinks=[...document.querySelectorAll("a[href]")].filter(a=>!(a.getAttribute("aria-label")||a.title||a.innerText||a.textContent||[...a.querySelectorAll("img[alt]")].map(i=>i.alt).join("")).trim());
    add("Link names",unnamedLinks.length?"warning":"pass",unnamedLinks.length?unnamedLinks.length+" link(s) have no detectable accessible name.":"All "+document.querySelectorAll("a[href]").length+" links have a detectable name.");
    const small=[...document.querySelectorAll("a[href],button,input,select,textarea,[role=button]")].filter(el=>{
      if(el.disabled||el.closest("[hidden]")||getComputedStyle(el).display==="none")return false;
      const r=el.getBoundingClientRect();if(r.width<1||r.height<1)return false;
      return r.width<40||r.height<40;
    });
    add("Touch target sizing",small.length?"warning":"pass",small.length?small.length+" visible interactive target(s) are smaller than 40 px in one dimension. Review on a touch device.":"No visible interactive target below 40 px detected.");
    const links=[...document.querySelectorAll('a[href*="?page="]')],badRoutes=links.filter(a=>{
      try{const url=new URL(a.href,location.href),page=url.searchParams.get("page");return page&&!ROUTES.includes(page);}catch(_){return true;}
    });
    add("Internal page routes",badRoutes.length?"fail":"pass",badRoutes.length?"Unknown page route(s): "+badRoutes.map(a=>a.href).slice(0,5).join(", "):links.length+" routed links use known page identifiers.");
    const h1=[...document.querySelectorAll("main h1")].filter(el=>{
      let node=el;
      while(node&&node.tagName!=="MAIN"){
        if(node.hidden||getComputedStyle(node).display==="none"||node.getAttribute("aria-hidden")==="true")return false;
        node=node.parentElement;
      }
      return true;
    });
    add("Main heading structure",h1.length===1?"pass":"warning",h1.length+" visible main h1 element(s) found. A page view should expose one primary heading.");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    add("Reduced-motion preference", "info", reduced?"This device requests reduced motion.":"This device has not requested reduced motion.");
    const fail=checks.filter(x=>x.status==="fail").length,warn=checks.filter(x=>x.status==="warning").length,passed=checks.filter(x=>x.status==="pass").length;
    $("p28Summary").innerHTML='<div><span>PASS</span><b>'+passed+'</b></div><div><span>WARNINGS</span><b>'+warn+'</b></div><div><span>FAILURES</span><b>'+fail+'</b></div><div><span>VIEWPORT</span><b>'+width+' px</b></div>';
    $("p28Results").innerHTML=checks.map(c=>'<article class="p28-check p28-'+c.status+'"><div><span class="p28-check-state">'+(c.status==="pass"?"PASS":c.status==="warning"?"REVIEW":c.status==="fail"?"FAIL":"INFO")+'</span><h4>'+esc(c.name)+'</h4></div><p>'+esc(c.detail)+'</p></article>').join("");
    return {passed,warn,fail};
  }
  function init(){
    const section=$("mobile-quality-audit");if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
    $("p28Run").addEventListener("click",inspect);
    window.addEventListener("resize",()=>{window.clearTimeout(window.__p28ResizeTimer);window.__p28ResizeTimer=window.setTimeout(inspect,180);},{passive:true});
    document.querySelectorAll("[data-p28-manual]").forEach(input=>input.addEventListener("change",()=>{
      const data=manualRead();data[input.dataset.p28Manual]=input.checked;manualWrite(data);setManual();
    }));
    setManual();inspect();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();