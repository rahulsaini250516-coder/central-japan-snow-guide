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
    const keys = ["yukiterra-resort-photos-v12", "yukiterra-resort-photos-v11", "cjsnow-resort-photos-v10"];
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

  function photoLicenseAllowed(value) {
    const license = String(value || "").toLowerCase().replace(/_/g, "-").trim();
    if (/^(cc0|cc0 1\\.0|public domain|pd|pdm)(\\b|$)/.test(license)) return true;
    const attribution = /\\bcc\\s*by(?:-sa)?(?:\\s|$|-)/.test(license) ||
      /\\bcc-by(?:-sa)?(?:-|\\s|$)/.test(license);
    return attribution && !/\\b(nc|nd)\\b/.test(license);
  }

  function photoText(value) {
    return String(value || "").toLowerCase().normalize("NFKC")
      .replace(/[^\\p{L}\\p{N}]+/gu, " ").trim();
  }

  async function searchDestinationPhotos(resort) {
    const phrases = [...new Set([
      ...(Array.isArray(resort.photoQueries) ? resort.photoQueries.slice(0, 2) : []),
      resort.photoQuery || (resort.name + " ski resort " + (resort.prefecture || "Japan")),
      resort.name + " ski resort Japan"
    ].filter(Boolean))].slice(0, 3);
    const results = await Promise.allSettled(phrases.map(async phrase => {
      const query = new URLSearchParams({
        action: "query", generator: "search", gsrsearch: phrase,
        gsrnamespace: "6", gsrlimit: "35", prop: "imageinfo",
        inprop: "url", iiprop: "url|extmetadata", iiurlwidth: "1600",
        format: "json", origin: "*"
      });
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 9000);
      try {
        const response = await fetch("https://commons.wikimedia.org/w/api.php?" + query.toString(), {
          signal: controller.signal, headers: { Accept: "application/json" }
        });
        if (!response.ok) throw new Error("Wikimedia Commons returned HTTP " + response.status);
        const payload = await response.json();
        return Object.values(payload.query?.pages || {}).map(page => {
          const info = page.imageinfo?.[0] || {};
          const meta = info.extmetadata || {};
          const plain = value => {
            const node = document.createElement("div");
            node.innerHTML = String(value || "");
            return (node.textContent || "").replace(/\\s+/g, " ").trim();
          };
          const title = page.title || "";
          const description = plain(meta.ImageDescription?.value || "");
          const license = plain(meta.LicenseShortName?.value || "");
          const author = plain(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons contributor");
          const width = Number(info.width || 0), height = Number(info.height || 0);
          const ratio = height ? width / height : 0;
          const corpus = photoText(title + " " + description);
          const aliases = [resort.name, resort.photoQuery, ...(resort.photoQueries || [])].filter(Boolean);
          let relevance = 0;
          aliases.forEach(alias => {
            const target = photoText(alias);
            if (target && corpus.includes(target)) relevance = Math.max(relevance, 120);
            const tokens = target.split(" ").filter(token => token.length >= 3 && !["ski","skiing","resort","snow","winter","japan","area"].includes(token));
            const hits = tokens.filter(token => corpus.includes(token));
            if (tokens.length && hits.length >= Math.min(2, tokens.length)) relevance = Math.max(relevance, 55 + hits.length * 15);
          });
          return {
            title, thumb: info.thumburl || "",
            source: page.fullurl || "",
            license, licenseUrl: plain(meta.LicenseUrl?.value || ""),
            author, score: relevance + Math.min(24, Math.round(Math.sqrt(width * height) / 120)),
            width, height
          };
        }).filter(photo =>
          /^https:\/\//i.test(photo.thumb) && /^https:\/\//i.test(photo.source) &&
          photoLicenseAllowed(photo.license) && photo.width >= 900 && photo.height >= 550 &&
          photo.width / photo.height >= 1.12 && photo.width / photo.height <= 2.45 && photo.score >= 55
        );
      } finally { window.clearTimeout(timer); }
    }));
    const unique = new Map();
    results.forEach(result => {
      if (result.status !== "fulfilled") return;
      result.value.forEach(photo => {
        if (!unique.has(photo.thumb)) unique.set(photo.thumb, photo);
      });
    });
    return [...unique.values()].sort((a,b) => b.score - a.score || (b.width*b.height) - (a.width*a.height)).slice(0,5);
  }

  async function loadDestinationPhotos() {
    if (window.__yukiterraPhase52PhotoLoad) return;
    window.__yukiterraPhase52PhotoLoad = true;
    try {
      const resorts = await (window.CJSnowData?.resorts?.() || Promise.resolve([]));
      const ids = new Set([params.get("id") || params.get("resort") || ""]);
      document.querySelectorAll("#profileMount .profile-related-card").forEach(card => {
        try { ids.add(new URL(card.href, window.location.href).searchParams.get("id") || ""); } catch (_) {}
      });
      ids.delete("");
      const targets = [...ids].map(id => resorts.find(item => item.id === id)).filter(Boolean);
      await Promise.all(targets.map(async resort => {
        if (cachedPhotoFor(resort.id)) return;
        const photos = await searchDestinationPhotos(resort);
        if (!photos.length) return;
        let entries = [];
        try {
          const saved = JSON.parse(localStorage.getItem("yukiterra-resort-photos-v11") || "[]");
          if (Array.isArray(saved)) entries = saved;
        } catch (_) {}
        const next = entries.filter(item => !Array.isArray(item) || item[0] !== resort.id);
        next.push([resort.id, photos]);
        try { localStorage.setItem("yukiterra-resort-photos-v11", JSON.stringify(next)); } catch (_) {}
        const shell = document.querySelector("#profileMount .profile-shell");
        if (shell) hydratePhotos(shell);
      }));
    } catch (error) {
      console.warn("Phase 52 destination photography could not be refreshed:", error);
    }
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
    if (shell.dataset.p52PhotoLoadStarted !== "true") {
      shell.dataset.p52PhotoLoadStarted = "true";
      loadDestinationPhotos();
    }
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
