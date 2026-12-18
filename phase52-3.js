/* YUKITERRA JAPAN — Phase 52.3 image recovery and resort content guardrails */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("page") !== "resort") return;
  if (window.YUKITERRA_PHASE72B_ACTIVE) return;
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const root = () => $("#profileMount");
  const currentId = () => params.get("id") || params.get("resort") || "";

  function resortIdFor(img) {
    if (img.matches("#profileHeroImage,.profile-webcam-preview img,.profile-camera-preview img")) return currentId();
    const card = img.closest(".profile-related-card");
    try { return new URL(card?.getAttribute("href") || "", location.href).searchParams.get("id") || ""; }
    catch (_) { return ""; }
  }
  function localAsset(id) {
    if (!/^[a-z0-9-]+$/i.test(String(id || ""))) return "";
    return new URL("./assets/resort-mini/" + id.toLowerCase() + ".webp", document.baseURI).href;
  }
  function markVisible(img) {
    if (!img.naturalWidth) return;
    img.hidden = false;
    img.classList.remove("p521-image-failed", "p521-photo-unavailable", "p522-media-empty");
    img.classList.add("p523-image-ready");
    const hero = img.closest(".profile-hero");
    if (hero) {
      hero.classList.remove("p511-hero-no-photo", "p521-hero-unavailable", "p522-illustrative-fallback");
      hero.classList.add("p511-hero-photo-ready", "p522-photo-visible");
    }
    const media = img.closest(".profile-related-media");
    if (media) media.classList.remove("p521-photo-unavailable", "p522-media-empty", "p523-photo-unavailable");
    const preview = img.closest(".profile-webcam-preview");
    const isPhotoFallback = img.classList.contains("p521-camera-fallback") ||
      img.classList.contains("p522-camera-photo-fallback") ||
      /\/assets\/resort-mini\//i.test(img.currentSrc || img.src);
    if (preview && isPhotoFallback) {
      preview.classList.add("p521-camera-photo-fallback", "p522-camera-photo-fallback");
      if (!preview.querySelector(".p523-not-live-label")) {
        const label = document.createElement("span");
        label.className = "p523-not-live-label";
        label.textContent = "RESORT PHOTO · NOT LIVE";
        preview.append(label);
      }
    }
  }
  function showUnavailable(img) {
    img.hidden = true;
    const hero = img.closest(".profile-hero");
    if (hero) hero.classList.add("p523-hero-photo-unavailable");
    const media = img.closest(".profile-related-media");
    if (media) media.classList.add("p523-photo-unavailable");
    const preview = img.closest(".profile-webcam-preview");
    if (preview) preview.classList.add("p523-photo-unavailable");
  }
  function restoreLocal(img, id) {
    const local = localAsset(id);
    if (!local) { showUnavailable(img); return; }
    if (img.dataset.p523LocalSrc === local && img.currentSrc === local && !img.naturalWidth) {
      showUnavailable(img);
      return;
    }
    if (img.currentSrc === local && img.naturalWidth) { markVisible(img); return; }
    img.dataset.p523LocalSrc = local;
    img.hidden = false;
    img.classList.remove("p521-image-loading", "p521-image-failed");
    img.onload = () => markVisible(img);
    img.onerror = () => {
      const generic = img.matches("#profileHeroImage") ? new URL("./assets/home-slideshow/slide-ski.webp", document.baseURI).href : "";
      if (generic && img.dataset.p523GenericTried !== "true") {
        img.dataset.p523GenericTried = "true";
        img.onload = () => {
          markVisible(img);
          img.closest(".profile-hero")?.classList.add("p522-illustrative-fallback");
          const credit = $("#profileHeroCredit");
          if (credit) credit.textContent = "Illustrative winter photograph · not resort-specific";
        };
        img.onerror = () => showUnavailable(img);
        img.src = generic;
        return;
      }
      showUnavailable(img);
    };
    img.src = local;
    if (img.matches("#profileHeroImage")) {
      const credit = $("#profileHeroCredit");
      if (credit) credit.textContent = "Resort directory photograph · local image";
    }
  }
  function bindImage(img) {
    if (!img || img.dataset.p523Bound === "true") return;
    img.dataset.p523Bound = "true";
    img.addEventListener("load", () => markVisible(img));
    img.addEventListener("error", () => restoreLocal(img, resortIdFor(img)));
    if (img.complete && img.naturalWidth) markVisible(img);
    else {
      const observedSrc = img.currentSrc || img.src;
      window.setTimeout(() => {
        if (!img.isConnected || img.naturalWidth) return;
        const now = img.currentSrc || img.src;
        if (now === observedSrc || !now) restoreLocal(img, resortIdFor(img));
      }, 3600);
    }
  }
  function repairImages(scope) {
    $$("#profileHeroImage,.profile-related-media img,.profile-webcam-preview img,.profile-camera-preview", scope).forEach(bindImage);
    const hero = $("#profileHeroImage", scope);
    if (hero && hero.hidden && !hero.naturalWidth) restoreLocal(hero, currentId());
  }
  function repairLayout(scope) {
    const shell = $(".profile-shell", scope);
    if (!shell || shell.dataset.p523LayoutReady === "true") return;
    shell.classList.add("p523-profile-audit");
    shell.dataset.p523LayoutReady = "true";
    $$(".p52-dashboard-module", shell).forEach(section => {
      section.style.removeProperty("height");
      section.style.removeProperty("min-height");
    });
    const weather = $("#profile-weather", shell);
    if (weather && !/model forecast|forecast estimate|not operator-reported/i.test(weather.innerText || "")) {
      const note = document.createElement("p");
      note.className = "p523-weather-provenance";
      note.textContent = "Forecast values are model estimates. Confirm lift operation, course openings and reported snow conditions with the resort operator before travelling.";
      weather.append(note);
    }
  }
  function run() {
    const scope = root();
    if (!scope) return;
    repairLayout(scope);
    repairImages(scope);
  }
  function start() {
    const scope = root();
    if (!scope) return;
    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; run(); });
    };
    const observer = new MutationObserver(schedule);
    observer.observe(scope, {childList:true, subtree:true, attributes:true, attributeFilter:["src","hidden"]});
    run();
    [700, 1800, 3800, 7000, 12000, 19000].forEach(ms => window.setTimeout(schedule, ms));
    window.addEventListener("pageshow", schedule);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})();
