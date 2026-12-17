/* YUKITERRA JAPAN — Phase 52 full-width resort intelligence dashboard */
(() => {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  if (params.get("page") !== "resort") return;

  const SECTION_IDS = [
    "profile-overview", "profile-seasonal", "profile-mountain",
    "profile-weather", "profile-trails", "profile-cameras",
    "profile-access", "profile-sources", "profile-related"
  ];

  function buildDashboard() {
    const mount = document.getElementById("profileMount");
    const shell = mount?.querySelector(".profile-shell");
    if (!shell || shell.dataset.phase52Ready === "true") return false;

    const hero = shell.querySelector(".profile-hero");
    const glance = shell.querySelector(".profile-glance");
    const intelligence = shell.querySelector("#profile-intelligence");
    const nav = shell.querySelector(".profile-anchor-nav");
    if (!hero || !nav || !shell.querySelector("#profile-overview")) return false;

    shell.classList.add("p52-resort-dashboard");

    // Keep the resort identity and mountain intelligence together as one
    // full-width briefing band directly beneath the photographic hero.
    const briefing = document.createElement("div");
    briefing.className = "p52-briefing";
    briefing.setAttribute("aria-label", "Mountain intelligence summary");
    if (glance) briefing.appendChild(glance);
    if (intelligence) briefing.appendChild(intelligence);
    hero.insertAdjacentElement("afterend", briefing);

    // A real dashboard grid replaces the narrow, article-like vertical stack.
    const grid = document.createElement("div");
    grid.className = "p52-dashboard-grid";
    grid.setAttribute("aria-label", "Resort information dashboard");
    nav.insertAdjacentElement("afterend", grid);

    SECTION_IDS.forEach(id => {
      const section = shell.querySelector("#" + id);
      if (section) {
        section.classList.add("p52-dashboard-module");
        grid.appendChild(section);
      }
    });

    const footer = shell.querySelector(".profile-footer-actions");
    if (footer) {
      footer.classList.add("p52-dashboard-footer");
      grid.appendChild(footer);
    }

    // Give the trail-map module a prominent route to the existing interactive
    // terrain explorer without replacing it with a static image.
    const trails = grid.querySelector("#profile-trails");
    if (trails && !trails.querySelector(".p52-map-explorer-link")) {
      const link = document.createElement("a");
      link.className = "p52-map-explorer-link";
      link.href = "./?page=trail-maps";
      link.innerHTML =
        '<span class="p52-map-art" aria-hidden="true">' +
          '<svg viewBox="0 0 640 180" preserveAspectRatio="xMidYMid slice">' +
            '<path d="M-20 145 C70 80 105 170 185 95 S300 15 385 92 520 160 660 35"/>' +
            '<path d="M-20 165 C70 100 115 190 195 115 S310 35 395 112 530 180 660 55"/>' +
            '<path d="M-20 125 C60 60 95 150 175 75 S290 -5 375 72 510 140 660 15"/>' +
            '<path d="M-20 105 C50 40 85 130 165 55 S280 -25 365 52 500 120 660 -5"/>' +
            '<path d="M-20 185 C80 120 125 210 205 135 S320 55 405 132 540 200 660 75"/>' +
          '</svg><span>INTERACTIVE TERRAIN EXPLORER</span>' +
        '</span>' +
        '<span class="p52-map-link-copy"><b>Explore the 3D mountain map</b><small>Open the existing zoomable topographic trail-map experience, with available terrain and mapped features.</small><strong>Open terrain explorer ↗</strong></span>';
      trails.appendChild(link);
    }

    // Improve destination-card image selection using the same current photo
    // cache populated by the resort-photo discovery process.
    hydrateRelatedPhotos(shell);
    shell.dataset.phase52Ready = "true";
    return true;
  }

  function cachedPhotoFor(id) {
    const keys = ["yukiterra-resort-photos-v11", "cjsnow-resort-photos-v10"];
    for (const key of keys) {
      try {
        const entries = JSON.parse(localStorage.getItem(key) || "[]");
        if (!Array.isArray(entries)) continue;
        const row = entries.find(item => Array.isArray(item) && item[0] === id);
        const photos = Array.isArray(row?.[1]) ? row[1] : [];
        const photo = photos.find(item =>
          item && /^https:\/\//i.test(item.thumb || "") &&
          /^https:\/\//i.test(item.source || "")
        );
        if (photo) return photo;
      } catch (_) {}
    }
    return null;
  }

  function hydrateRelatedPhotos(root) {
    root.querySelectorAll(".profile-related-card").forEach(card => {
      const href = card.getAttribute("href") || "";
      let id = "";
      try { id = new URL(href, window.location.href).searchParams.get("id") || ""; }
      catch (_) {}
      if (!id) return;
      const photo = cachedPhotoFor(id);
      const img = card.querySelector(".profile-related-media img");
      if (!photo || !img || img.dataset.p52PhotoApplied === "true") return;
      img.dataset.p52PhotoApplied = "true";
      img.src = photo.thumb;
      img.alt = photo.title || (id.replace(/-/g, " ") + " ski-area photograph");
      img.dataset.photoSource = photo.source;
    });
  }

  function start() {
    const mount = document.getElementById("profileMount");
    if (!mount) return;
    const observer = new MutationObserver(() => {
      if (buildDashboard()) observer.disconnect();
    });
    observer.observe(mount, { childList: true, subtree: true });
    if (buildDashboard()) observer.disconnect();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
