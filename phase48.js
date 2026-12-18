/* YUKITERRA JAPAN — Phase 48 discovery interaction polish */
(() => {
  "use strict";
  const grid=document.getElementById("resortGrid");
  if(!grid)return;
  const syncLoadedImages=()=>{
    grid.querySelectorAll(".resort-card .card-image img").forEach(img=>{
      if(img.complete&&img.naturalWidth>0)img.closest(".card-image")?.classList.add("p48-image-ready");
      if(!img.dataset.p48Bound){img.dataset.p48Bound="1";img.addEventListener("load",()=>img.closest(".card-image")?.classList.add("p48-image-ready"),{once:true});}
    });
  };
  syncLoadedImages();
  new MutationObserver(syncLoadedImages).observe(grid,{childList:true,subtree:true});
})();
