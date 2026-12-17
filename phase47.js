/* YUKITERRA JAPAN — Phase 47: 3D topographic previews on every resort discovery card */
(() => {
  "use strict";
  const GRID_SELECTOR = "#resortGrid";
  const CARD_SELECTOR = ".resort-card";
  const escapeAttribute = value => String(value || "").replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[char]));

  function addPreview(card) {
    if (!card || card.querySelector(".p47-card-map-wrap")) return;
    const resortId = card.dataset.resortId;
    const facts = card.querySelector(".discovery-card-facts");
    if (!resortId || !facts) return;

    const id = escapeAttribute(resortId);
    const preview = document.createElement("section");
    preview.className = "p47-card-map-wrap";
    preview.setAttribute("aria-label", "Topographic terrain preview");
    preview.innerHTML = `
      <div class="p47-card-map-heading">
        <span>THE MOUNTAIN · TERRAIN PREVIEW</span>
        <span>3D / TOPO</span>
      </div>
      <div class="resort-mini-map p41-card-map p47-mini-map"
           data-p41-card-map="directory-${id}"
           data-p41-resort-id="${id}"
           role="group"
           aria-label="Topographic elevation preview for this resort. Open the full map for available mapped pistes.">
        <div class="p41-card-map-canvas" aria-hidden="true"></div>
        <span class="p41-card-map-mode" data-mode="loading">3D TERRAIN · SCROLL TO LOAD</span>
        <span class="p41-card-map-credit">© OpenStreetMap · CARTO · OpenTopoMap · DEM</span>
        <button class="p47-card-map-open" type="button" data-p47-open-map="${id}">
          Explore mountain map <span aria-hidden="true">↗</span>
        </button>
      </div>`;
    facts.insertAdjacentElement("afterend", preview);

    const openButton = preview.querySelector("[data-p47-open-map]");
    openButton?.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      const mapEngine = document.querySelector("#p41Engine");
      if (window.P41TrailMap && typeof window.P41TrailMap.selectResort === "function") {
        window.P41TrailMap.selectResort(resortId, true);
      } else if (mapEngine) {
        mapEngine.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  function sync() {
    const grid = document.querySelector(GRID_SELECTOR);
    if (!grid) return;
    grid.querySelectorAll(CARD_SELECTOR).forEach(addPreview);
    if (window.P41TrailMap && typeof window.P41TrailMap.observeCardPreviews === "function") {
      window.P41TrailMap.observeCardPreviews(grid);
    }
  }

  function init() {
    sync();
    const grid = document.querySelector(GRID_SELECTOR);
    if (!grid || !("MutationObserver" in window)) return;
    const observer = new MutationObserver(sync);
    observer.observe(grid, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
