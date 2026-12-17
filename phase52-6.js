/* YUKITERRA JAPAN — Phase 52.6 structural integration and honest media states */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("page") !== "resort") return;
  const $ = (s,r=document) => r.querySelector(s);
  const $$ = (s,r=document) => [...r.querySelectorAll(s)];
  const id = () => params.get("id") || params.get("resort") || "";
  const safeHttps = value => { try { const u=new URL(String(value||"")); return u.protocol==="https:"?u.href:""; } catch (_) { return ""; } };

  function integrateSources(root) {
    const section=$("#profile-sources",root);
    const panel=$("#p524-provenance",root);
    if (!section) return;
    // The source-confidence detail belongs inside the existing Sources section,
    // not as a second top-level dashboard module at the end of the page.
    if (panel && panel.parentElement!==section) section.append(panel);
    if (panel) {
      panel.classList.add("p526-provenance-integrated");
      const eyebrow=$(".p524-eyebrow",panel);
      if (eyebrow) eyebrow.textContent="SOURCE CONFIDENCE & REVIEW";
    }
    // The provenance footer supersedes this older one-line review summary.
    const duplicate=$(".profile-data-note",section);
    if (duplicate) duplicate.remove();
  }

  function ensurePhotoPlaceholder(media, resortName) {
    if (!media || $(".p526-photo-placeholder",media)) return;
    media.classList.add("p526-photo-empty");
    const panel=document.createElement("div");
    panel.className="p526-photo-placeholder";
    const label=document.createElement("span");
    label.textContent="DESTINATION PHOTOGRAPH";
    const title=document.createElement("strong");
    title.textContent=resortName || "Resort image unavailable";
    const note=document.createElement("small");
    note.textContent="No verified photograph loaded";
    panel.append(label,title,note);
    media.append(panel);
  }

  function watchRelatedImages(root) {
    $$(".profile-related-card",root).forEach(card=>{
      const media=$(".profile-related-media",card);
      const img=$("img",media);
      const name=$(".profile-related-body b",card)?.textContent?.trim() || "Resort";
      if (!media || !img) return;
      const clear=()=>{
        if (img.naturalWidth>0) {
          media.classList.remove("p526-photo-empty");
          $(".p526-photo-placeholder",media)?.remove();
        }
      };
      img.addEventListener("load",clear);
      img.addEventListener("error",()=>ensurePhotoPlaceholder(media,name));
      img.addEventListener("p521:photo-failed",()=>ensurePhotoPlaceholder(media,name));
      if (img.complete && img.naturalWidth>0) clear();
      else if (img.complete && img.naturalWidth===0 && img.hidden) ensurePhotoPlaceholder(media,name);
    });
  }

  async function enhanceCameraEmpty(root) {
    const empty=$("#profile-cameras .profile-camera-empty",root);
    if (!empty || empty.dataset.p526Enhanced==="true") return;
    empty.dataset.p526Enhanced="true";
    empty.classList.add("p526-camera-empty");
    const title=document.createElement("strong");
    title.className="p526-camera-title";
    title.textContent="No verified camera listing";
    const detail=document.createElement("span");
    detail.className="p526-camera-detail";
    detail.textContent="This guide has no matched camera feed for this resort. It does not mean the resort has no webcams.";
    const link=document.createElement("a");
    link.className="p526-camera-operator-link";
    link.textContent="Check the resort operator ↗";
    link.target="_blank";
    link.rel="noopener noreferrer";
    try {
      const resorts=await window.CJSnowData?.resorts?.() || [];
      const resort=resorts.find(item=>item.id===id());
      const href=safeHttps(resort?.official);
      if (href) link.href=href;
      else link.remove();
    } catch (_) { link.remove(); }
    empty.replaceChildren(title,detail);
    if (link.href) empty.append(link);
  }

  function run(root) {
    if (!root) return;
    integrateSources(root);
    watchRelatedImages(root);
    enhanceCameraEmpty(root);
  }

  function start() {
    const mount=$("#profileMount");
    if (!mount) return;
    let queued=false;
    const schedule=()=>{
      if(queued)return;
      queued=true;
      requestAnimationFrame(()=>{queued=false;run(mount);});
    };
    const observer=new MutationObserver(schedule);
    observer.observe(mount,{childList:true,subtree:true,attributes:true,attributeFilter:["src","hidden"]});
    run(mount);
    [600,1600,3600,7000,12000,18000].forEach(ms=>window.setTimeout(schedule,ms));
    window.addEventListener("pageshow",schedule);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)schedule();});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();
