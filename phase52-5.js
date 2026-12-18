/* YUKITERRA JAPAN — Phase 52.5 final resort profile visual refinement */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("page") !== "resort") return;
  if (window.YUKITERRA_PHASE72B_ACTIVE) return;
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const resortId = () => params.get("id") || params.get("resort") || "";
  const localImage = id => /^[a-z0-9-]+$/i.test(id || "")
    ? new URL("./assets/resort-mini/" + id.toLowerCase() + ".webp", document.baseURI).href : "";

  function idForImage(img) {
    if (img.matches("#profileHeroImage")) return resortId();
    const card = img.closest(".profile-related-card");
    if (!card) return "";
    try { return new URL(card.getAttribute("href") || "", location.href).searchParams.get("id") || ""; }
    catch (_) { return ""; }
  }

  function useLocalFallback(img, id) {
    const src = localImage(id);
    if (!src || img.dataset.p525FallbackTried === "true") return;
    if (img.currentSrc === src && img.naturalWidth > 0) return;
    img.dataset.p525FallbackTried = "true";
    img.hidden = false;
    img.classList.remove("p521-image-failed", "p521-photo-unavailable", "p522-media-empty");
    img.onload = () => {
      if (!img.naturalWidth) return;
      img.hidden = false;
      img.classList.add("p525-image-ready");
      img.closest(".profile-hero")?.classList.add("p525-hero-ready");
      img.closest(".profile-related-media")?.classList.add("p525-image-ready");
    };
    img.onerror = () => {
      img.hidden = true;
      img.closest(".profile-hero")?.classList.add("p525-hero-image-unavailable");
      img.closest(".profile-related-media")?.classList.add("p525-image-unavailable");
    };
    img.src = src;
  }

  function watchImage(img) {
    if (!img || img.dataset.p525Watched === "true") return;
    img.dataset.p525Watched = "true";
    img.loading = "eager";
    img.decoding = "async";
    const check = () => {
      if (!img.isConnected || img.naturalWidth > 0) return;
      if (img.classList.contains('p521-image-loading')) { window.setTimeout(check, 7000); return; }
      const id = idForImage(img);
      if (!id) return;
      useLocalFallback(img, id);
    };
    img.addEventListener("error", check);
    if (img.complete && !img.naturalWidth) check();
    else window.setTimeout(check, 2800);
  }

  function repairImages(scope) {
    $$("#profileHeroImage,.profile-related-media img", scope).forEach(watchImage);
  }

  function integrateProvenance(scope) {
    const panel = $("#p524-provenance", scope);
    const sourceSection = $("#profile-sources", scope);
    if (!panel || !sourceSection) return;
    panel.classList.add("p525-provenance-wide", "p526-provenance-integrated");
    if (panel.parentElement !== sourceSection) sourceSection.append(panel);
  }

  function refineLayout(scope) {
    const shell = $(".profile-shell.p52-resort-dashboard", scope);
    if (!shell || shell.dataset.p525Polished === "true") return;
    shell.dataset.p525Polished = "true";
    shell.classList.add("p525-final-polish");
    const grid = $(".p52-dashboard-grid", shell);
    if (grid) grid.classList.add("p525-balanced-grid");
    const provenance = $("#p524-provenance", shell);
    if (provenance) integrateProvenance(scope);
  }

  function run() {
    const mount = $("#profileMount");
    if (!mount) return;
    const shell = $(".profile-shell", mount);
    if (shell) {
      refineLayout(mount);
      integrateProvenance(mount);
      repairImages(mount);
    }
  }

  function start() {
    const mount = $("#profileMount");
    if (!mount) return;
    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; run(); });
    };
    const observer = new MutationObserver(schedule);
    observer.observe(mount, {childList:true, subtree:true, attributes:true, attributeFilter:["src","hidden"]});
    run();
    [500, 1400, 3000, 5500, 9000, 15000, 22000].forEach(ms => window.setTimeout(schedule, ms));
    window.addEventListener("pageshow", schedule);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})();
