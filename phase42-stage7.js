/* Phase 42 — Stage 7: premium motion, animation and interaction system */
(() => {
  "use strict";
  const motionPreference = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const profileSelectors = ".profile-hero,.profile-anchor-nav,.profile-weather-panel,.profile-content-section,.profile-related-section";

  function addScrollProgress() {
    if (!document.body || document.getElementById("p42s7-scroll-progress")) return;
    const bar = document.createElement("div");
    bar.id = "p42s7-scroll-progress";
    bar.className = "p42s7-scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.append(bar);
    let frame = 0;
    const render = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const root = document.documentElement;
        const height = Math.max(root.scrollHeight, document.body.scrollHeight);
        const maximum = Math.max(0, height - window.innerHeight);
        const progress = maximum > 1 ? Math.min(1, Math.max(0, window.scrollY / maximum)) : 0;
        bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
        bar.classList.toggle("is-scrollable", maximum > 80);
        frame = 0;
      });
    };
    window.addEventListener("scroll", render, { passive: true });
    window.addEventListener("resize", render, { passive: true });
    window.addEventListener("load", render, { passive: true });
    window.addEventListener("pageshow", render, { passive: true });
    render();
  }

  function animateEditorialIntro() {
    if (motionPreference?.matches) return;
    const intro = document.querySelector(".stage6-page-intro");
    if (!intro) return;
    const order = [
      ".stage6-breadcrumb",
      ".stage6-kicker",
      ".stage6-ordinal",
      ".stage6-intro-copy h1",
      ".stage6-intro-copy > p",
      ".stage6-intro-actions",
      ".stage6-intro-aside",
      ".stage6-intro-foot"
    ];
    order.forEach((selector, index) => {
      intro.querySelectorAll(selector).forEach(element => {
        element.style.setProperty("--p42s7-delay", (index * 55) + "ms");
        element.classList.add("p42s7-entrance");
      });
    });
  }

  let revealObserver = null;
  function createRevealObserver() {
    if (motionPreference?.matches || !("IntersectionObserver" in window)) return null;
    return new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("p42s7-visible");
        revealObserver?.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
  }

  function revealProfileNodes(root = document) {
    if (motionPreference?.matches) return;
    const matches = [];
    if (root.matches?.(profileSelectors)) matches.push(root);
    if (root.querySelectorAll) matches.push(...root.querySelectorAll(profileSelectors));
    [...new Set(matches)].forEach(element => {
      if (element.classList.contains("p42s7-scroll-in")) return;
      if (element.closest("[hidden],.p34-reveal")) return;
      if (getComputedStyle(element).display === "none") return;
      element.classList.add("p42s7-scroll-in");
      if (revealObserver) revealObserver.observe(element);
      else element.classList.add("p42s7-visible");
    });
  }

  function init() {
    addScrollProgress();
    if (motionPreference?.matches) return;
    revealObserver = createRevealObserver();
    animateEditorialIntro();
    revealProfileNodes();

    if ("MutationObserver" in window) {
      const contentObserver = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(node => {
          if (node.nodeType === 1) revealProfileNodes(node);
        }));
      });
      contentObserver.observe(document.body, { childList: true, subtree: true });
      window.addEventListener("pagehide", () => contentObserver.disconnect(), { once: true });
    }

    if (motionPreference?.addEventListener) {
      motionPreference.addEventListener("change", event => {
        if (!event.matches) return;
        revealObserver?.disconnect();
        document.querySelectorAll(".p42s7-entrance").forEach(element => {
          element.classList.remove("p42s7-entrance");
          element.style.removeProperty("--p42s7-delay");
        });
        document.querySelectorAll(".p42s7-scroll-in").forEach(element => {
          element.classList.remove("p42s7-scroll-in", "p42s7-visible");
        });
      }, { once: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();