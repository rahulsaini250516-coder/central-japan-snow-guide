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

  function hydratePhotos(root) {
    const resortId = params.get("id") || params.get("resort") || "";
    const heroImage = root.querySelector("#profileHeroImage");
    const heroCredit = root.querySelector("#profileHeroCredit");
    if (resortId && heroImage && !heroImage.dataset.p52PhotoApplied) {
      const photo = cachedPhotoFor(resortId);
      if (photo) {
        heroImage.dataset.p52PhotoApplied = "true";
        heroImage.src = photo.thumb;
        heroImage.alt = photo.title || (resortId.replace(/-/g, " ") + " ski-area photograph");
        if (heroCredit) {
          heroCredit.replaceChildren();
          heroCredit.append(document.createTextNode("Photo: "));
          const link = document.createElement("a");
          link.href = photo.source;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = photo.author || "Photographer";
          heroCredit.append(link, document.createTextNode(" · " + (photo.license || "Source")));
        }
      }
    }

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
    });
  }

  function buildDashboard() {
    const mount = document.getElementById("profileMount");
    const shell = mount?.querySelector(".profile-shell");
    if (!shell) return false;

    if (shell.dataset.phase52Ready !== "true") {
      const hero = shell.querySelector(".profile-hero");
      const glance = shell.querySelector(".profile-glance");
      const nav = shell.querySelector(".profile-anchor-nav");
      if (!hero || !nav || !shell.querySelector("#profile-overview")) return false;

      shell.classList.add("p52-resort-dashboard");

      const briefing = document.createElement("div");
      briefing.className = "p52-briefing";
      briefing.setAttribute("aria-label", "Mountain intelligence summary");
      if (glance) briefing.appendChild(glance);
      hero.insertAdjacentElement("afterend", briefing);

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
      shell.dataset.phase52Ready = "true";
    }

    const briefing = shell.querySelector(".p52-briefing");
    const intelligence = shell.querySelector("#profile-intelligence");
    if (briefing && intelligence && !briefing.contains(intelligence)) {
      briefing.appendChild(intelligence);
    }
    hydratePhotos(shell);
    return Boolean(briefing && intelligence);
  }

  function start() {
    const mount = document.getElementById("profileMount");
    if (!mount) return;
    const observer = new MutationObserver(() => {
      if (buildDashboard()) observer.disconnect();
    });
    observer.observe(mount, { childList: true, subtree: true });
    if (buildDashboard()) observer.disconnect();

    // If an upstream data request is unusually slow, leave the layout usable
    // and stop observing after a bounded wait.
    window.setTimeout(() => {
      buildDashboard();
      observer.disconnect();
    }, 20000);

    // Photo discovery is asynchronous on first visit. Recheck its local cache
    // briefly so the hero and related cards can upgrade from local placeholders
    // to the best available destination photographs without a page reload.
    [900, 2400, 5200, 9000].forEach(delay => {
      window.setTimeout(() => {
        const shell = mount.querySelector(".profile-shell");
        if (shell) hydratePhotos(shell);
      }, delay);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
