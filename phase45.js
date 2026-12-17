/* YUKITERRA JAPAN — Phase 45 motion and resilient image loading */
(() => {
  "use strict";
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  function installImageFallbacks() {
    document.querySelectorAll("img[data-fallback-src]").forEach((img) => {
      if (img.dataset.p45FallbackBound === "1") return;
      img.dataset.p45FallbackBound = "1";
      img.addEventListener("error", () => {
        if (img.dataset.p45FallbackUsed === "1") return;
        const fallback = img.dataset.fallbackSrc;
        if (!fallback) return;
        img.dataset.p45FallbackUsed = "1";
        img.src = fallback;
      }, { once: false });
    });
  }

  function installScrollReveals() {
    if (reduce) return;
    const selectors = [
      ".home-editorial-heading", ".home-destination-card", ".home-snow-head",
      ".home-snow-grid > *", ".home-tools-heading", ".home-tool-card",
      ".home-terrain-copy", ".home-terrain-art", ".home-experiences-head",
      ".home-experience-card", ".home-closing > div",
      ".section-heading", ".stage6-page-intro", ".profile-hero"
    ];
    const nodes = [...new Set(selectors.flatMap(selector => [...document.querySelectorAll(selector)]))]
      .filter(el => !el.closest("[hidden]") && getComputedStyle(el).display !== "none");
    if (!nodes.length) return;
    nodes.forEach((el, index) => {
      el.setAttribute("data-p45-reveal", "");
      el.style.setProperty("--p45-delay", (index % 4) * 65 + "ms");
    });
    document.documentElement.classList.add("p45-motion-ready");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(el => el.classList.add("p45-is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("p45-is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.06 });
    nodes.forEach(el => observer.observe(el));
    window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
  }

  function pauseDecorativeMotionWhenHidden() {
    const sync = () => document.documentElement.classList.toggle("p45-page-hidden", document.visibilityState !== "visible");
    document.addEventListener("visibilitychange", sync);
    sync();
  }

  function init() {
    installImageFallbacks();
    installScrollReveals();
    pauseDecorativeMotionWhenHidden();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
