/* YUKITERRA JAPAN — Phase 52.2 resort-profile recovery */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("page") !== "resort") return;

  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const mount = () => $("#profileMount");
  const currentId = () => params.get("id") || params.get("resort") || "";

  function localPhoto(id) {
    const slug = String(id || "").trim().toLowerCase();
    return slug ? "./assets/resort-mini/" + encodeURIComponent(slug) + ".webp" : "";
  }

  function revealImage(img) {
    if (!img || !img.naturalWidth) return;
    img.hidden = false;
    img.classList.remove("p521-image-loading", "p521-image-failed");
    img.classList.add("p521-image-ready", "p522-photo-visible");
    const hero = img.closest(".profile-hero");
    if (hero) {
      hero.classList.remove("p511-hero-no-photo");
      hero.classList.add("p511-hero-photo-ready", "p522-photo-visible");
    }
    const media = img.closest(".profile-related-media");
    if (media) media.classList.remove("p521-photo-unavailable", "p522-media-empty");
  }

  function markUnavailable(img) {
    if (!img) return;
    img.hidden = true;
    img.classList.add("p521-image-failed");
    const heroMedia = img.closest(".profile-hero-media");
    if (heroMedia) heroMedia.classList.add("p521-hero-unavailable");
    const relatedMedia = img.closest(".profile-related-media");
    if (relatedMedia) relatedMedia.classList.add("p521-photo-unavailable");
  }

  function addPhotoFallbackLabel(preview) {
    if (!preview || $(".p522-photo-label", preview)) return;
    const label = document.createElement("span");
    label.className = "p522-photo-label";
    label.textContent = "RESORT PHOTO · NOT LIVE";
    preview.append(label);
  }

  function applyLocalFallback(img, id, options={}) {
    if (!img || img.dataset.p522LocalTried === "true") return;
    img.dataset.p522LocalTried = "true";
    const preview = img.closest(".profile-webcam-preview");
    const local = localPhoto(id);
    if (!local) { markUnavailable(img); return; }

    img.onload = () => {
      revealImage(img);
      if (preview) {
        preview.classList.add("p521-camera-photo-fallback", "p522-camera-photo-fallback");
        addPhotoFallbackLabel(preview);
        const note = $(".webcam-preview-unavailable", preview);
        if (note) note.hidden = true;
      }
      if (options.hero) {
        const credit = $("#profileHeroCredit");
        if (credit) credit.textContent = "Resort directory photograph · local image";
      }
    };
    img.onerror = () => {
      if (options.hero && !img.dataset.p522GenericTried) {
        img.dataset.p522GenericTried = "true";
        img.onload = () => {
          revealImage(img);
          img.closest(".profile-hero")?.classList.add("p522-illustrative-fallback");
          const credit = $("#profileHeroCredit");
          if (credit) credit.textContent = "Illustrative winter photograph · not resort-specific";
        };
        img.onerror = () => markUnavailable(img);
        img.src = "./assets/home-slideshow/slide-ski.webp";
        return;
      }
      markUnavailable(img);
    };
    img.hidden = false;
    img.src = local;
  }

  function bindImage(img) {
    if (!img || img.dataset.p522Bound === "true") return;
    img.dataset.p522Bound = "true";
    img.addEventListener("load", () => revealImage(img));
    img.addEventListener("p521:photo-failed", () => {
      const hero = img.closest(".profile-hero");
      if (hero) applyLocalFallback(img, currentId(), {hero:true});
      else {
        const card = img.closest(".profile-related-card");
        let id = "";
        try { id = new URL(card?.href || "", location.href).searchParams.get("id") || ""; } catch (_) {}
        if (id) applyLocalFallback(img, id);
        else markUnavailable(img);
      }
    });
    img.addEventListener("error", () => {
      if (img.dataset.p521PhotoReady === "true" || img.classList.contains("p521-image-loading")) return;
      if (img.closest(".profile-hero")) applyLocalFallback(img, currentId(), {hero:true});
      else if (img.closest(".profile-related-media")) {
        const card = img.closest(".profile-related-card");
        let id = "";
        try { id = new URL(card?.href || "", location.href).searchParams.get("id") || ""; } catch (_) {}
        if (id) applyLocalFallback(img, id);
        else markUnavailable(img);
      } else if (img.closest(".profile-webcam-preview")) {
        const preview = img.closest(".profile-webcam-preview");
        const videoButton = $("[data-profile-webcam-play]", preview);
        const videoId = videoButton?.dataset.profileWebcamPlay || "";
        if (videoId && !img.dataset.p522PosterRetried) {
          img.dataset.p522PosterRetried = "true";
          img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(videoId) + "/hqdefault.jpg";
        } else {
          applyLocalFallback(img, currentId());
        }
      }
    });
    if (img.complete && img.naturalWidth > 0) revealImage(img);
  }

  function repairImages(root) {
    $$("#profileHeroImage, .profile-related-media img, .profile-webcam-preview img, .profile-camera-preview", root)
      .forEach(bindImage);
    const hero = $("#profileHeroImage", root);
    if (hero && hero.hidden && hero.dataset.p521PhotoReady === "true") {
      hero.hidden = false;
      revealImage(hero);
    }
    if (hero && hero.complete && hero.naturalWidth === 0 &&
        !hero.classList.contains("p521-image-loading") &&
        hero.dataset.p522LocalTried !== "true") {
      applyLocalFallback(hero, currentId(), {hero:true});
    }
  }

  function cleanEmptyPanels(root) {
    $$(".p52-dashboard-module, .profile-panel, .profile-weather-panel", root).forEach(panel => {
      if (panel.dataset.p522Checked === "true") return;
      const text = (panel.innerText || "").replace(/\s+/g, " ").trim();
      const hasVisual = !!$("img:not([hidden]), svg, canvas, iframe, video, table", panel);
      const hasControls = !!$("button, a, input, select", panel);
      if (text.length < 12 && !hasVisual && !hasControls) {
        panel.classList.add("p522-empty-panel");
        panel.setAttribute("aria-hidden", "true");
      }
      panel.dataset.p522Checked = "true";
    });
  }

  function normalizeProfile(root) {
    const shell = $(".profile-shell", root);
    if (!shell) return;
    shell.classList.add("p522-profile-recovery");
    $$(".p52-dashboard-module", shell).forEach(section => {
      section.style.removeProperty("height");
      section.style.removeProperty("min-height");
    });
    repairImages(shell);
    cleanEmptyPanels(shell);
  }

  function start() {
    const root = mount();
    if (!root) return;
    let scheduled = false;
    const run = () => {
      scheduled = false;
      normalizeProfile(root);
    };
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(run);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(root, {childList:true, subtree:true, attributes:true, attributeFilter:["src","hidden","class"]});
    schedule();
    [400, 1200, 2600, 5200, 9000, 15000].forEach(delay => setTimeout(schedule, delay));
    window.addEventListener("pageshow", schedule);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})();