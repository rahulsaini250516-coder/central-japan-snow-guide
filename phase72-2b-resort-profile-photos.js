/* Phase 72.2B — shared destination-photo hydration for full resort profiles.
   Uses only the v15 licence-filtered destination cache, verified curated Commons
   fallbacks, or clearly labelled Pexels editorial references. Never treats local
   miniature artwork or a static photo as a webcam/live-condition image. */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("page") !== "resort") return;
  if (window.__YUKITERRA_PHASE72B_PROFILE_BRIDGE) return;
  window.__YUKITERRA_PHASE72B_PROFILE_BRIDGE = true;

  const CACHE_KEY = "yukiterra-resort-photos-v15";
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const currentId = params.get("id") || params.get("resort") || "";
  const validHttps = value => {
    try {
      const url = new URL(String(value || ""), location.href);
      return url.protocol === "https:" ? url.href : "";
    } catch (_) { return ""; }
  };
  const licenceAllowed = value => {
    const licence = String(value || "").toLowerCase().replace(/_/g, "-").trim();
    if (licence === "pexels license") return true;
    if (/^(cc0|cc0 1\.0|public domain|pd|pdm)(\b|$)/.test(licence)) return true;
    const attribution = /\bcc\s*by(?:-sa)?(?:\s|$|-)/.test(licence) ||
      /\bcc-by(?:-sa)?(?:-|\s|$)/.test(licence);
    return attribution && !/\b(nc|nd)\b/.test(licence);
  };

  function readCachedPhotos(id) {
    try {
      const rows = JSON.parse(localStorage.getItem(CACHE_KEY) || "[]");
      const row = Array.isArray(rows) ? rows.find(item => Array.isArray(item) && item[0] === id) : null;
      const photos = Array.isArray(row && row[1]) ? row[1] : [];
      return photos.filter(photo =>
        photo && validHttps(photo.thumb) && validHttps(photo.source) &&
        licenceAllowed(photo.license)
      );
    } catch (_) { return []; }
  }

  function curatedPhoto(id) {
    const map = window.YUKITERRA_RESORT_PHOTO_FALLBACKS || {};
    const photo = map[id];
    if (!photo || !validHttps(photo.thumb) || !validHttps(photo.source) || !licenceAllowed(photo.license)) return null;
    return {
      title: id.replace(/-/g, " ") + " destination photograph",
      thumb: photo.thumb,
      source: photo.source,
      author: photo.author || "Photographer",
      license: photo.license,
      licenseUrl: validHttps(photo.licenseUrl) || photo.source
    };
  }

  function editorialPhotos(id) {
    const library = Array.isArray(window.YUKITERRA_PHOTO_LIBRARY) ? window.YUKITERRA_PHOTO_LIBRARY : [];
    if (!library.length) return [];
    const normalized = String(id || "").toLowerCase();
    let preferred = null;
    if (normalized.includes("hakuba")) preferred = library.find(photo => photo.id === "hakuba-winter-landscape");
    if (!preferred && /yuzawa|naeba|maiko|kandatsu|iwappara/.test(normalized)) {
      preferred = library.find(photo => photo.id === "yuzawa-snowmobile");
    }
    if (!preferred) preferred = library.find(photo => photo.id === "japan-resort-panorama");
    const candidates = [
      preferred,
      ...library.filter(photo => photo.resortRepresentative && photo.location === "Japan")
    ];
    const unique = new Set();
    return candidates.filter(photo => {
      if (!photo || unique.has(photo.id)) return false;
      unique.add(photo.id);
      const thumb = validHttps(photo.cardSrc || photo.src);
      const source = validHttps(photo.source);
      return !!thumb && !!source;
    }).map(photo => ({
      title: photo.title || "Japanese winter editorial photograph",
      thumb: validHttps(photo.cardSrc || photo.src),
      source: photo.source,
      author: photo.author || "Photographer",
      license: "Pexels License",
      licenseUrl: validHttps(photo.licenseUrl) || "https://www.pexels.com/license/",
      editorial: true,
      location: photo.location || "Japan"
    }));
  }

  function sourceCandidates(id) {
    const cached = readCachedPhotos(id);
    if (cached.length) return { photos: cached, kind: "destination" };
    const curated = curatedPhoto(id);
    if (curated) return { photos: [curated], kind: "destination" };
    return { photos: editorialPhotos(id), kind: "editorial" };
  }

  function writeCredit(target, photo, kind) {
    if (!target || !photo) return;
    target.replaceChildren();
    target.append(document.createTextNode("Photo: "));
    const link = document.createElement("a");
    link.href = validHttps(photo.source) || "#";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = photo.author || "Photographer";
    target.append(link);
    const note = kind === "editorial"
      ? " · EDITORIAL REFERENCE · NOT RESORT-SPECIFIC"
      : " · " + (photo.license || "Source");
    target.append(document.createTextNode(note));
    if (kind === "editorial" && photo.location) {
      target.append(document.createTextNode(" · " + photo.location));
    }
  }

  function writeRelatedCredit(media, photo, kind) {
    if (!media || !photo) return;
    let credit = $(".p521-photo-credit", media);
    if (!credit) {
      credit = document.createElement("a");
      credit.className = "p521-photo-credit";
      credit.target = "_blank";
      credit.rel = "noopener noreferrer";
      media.append(credit);
    }
    credit.href = validHttps(photo.source) || "#";
    credit.textContent = kind === "editorial"
      ? "Editorial reference · not resort-specific"
      : (photo.author || "Photographer") + " · " + (photo.license || "Source");

    let label = $(".p72b-photo-kind", media);
    if (kind === "editorial") {
      if (!label) {
        label = document.createElement("span");
        label.className = "p72b-photo-kind";
        media.append(label);
      }
      label.textContent = "EDITORIAL REFERENCE · NOT RESORT-SPECIFIC";
    } else if (label) {
      label.remove();
    }
  }

  function applyCandidateList(img, id, resortName, photos, kind) {
    if (!img || !photos.length) {
      if (img) img.hidden = true;
      return;
    }
    const failed = new Set();
    try {
      JSON.parse(img.dataset.p72bFailedSources || "[]").forEach(url => failed.add(url));
    } catch (_) {}
    const usable = photos.filter(photo =>
      validHttps(photo.thumb) && validHttps(photo.source) && licenceAllowed(photo.license)
    );
    let index = 0;

    const attempt = () => {
      while (index < usable.length && failed.has(usable[index].thumb)) index++;
      if (index >= usable.length) {
        img.hidden = true;
        img.classList.remove("p521-image-loading");
        img.classList.add("p521-image-failed");
        return;
      }

      const photo = usable[index++];
      const desired = validHttps(photo.thumb);
      const current = validHttps(img.getAttribute("src"));
      if (img.dataset.p72bManagedSrc === desired && current === desired && !img.dataset.p72bFailed) {
        img.hidden = false;
        if (img.matches("#profileHeroImage")) writeCredit($("#profileHeroCredit"), photo, kind);
        else writeRelatedCredit(img.closest(".profile-related-media"), photo, kind);
        return;
      }

      img.dataset.p72bManagedSrc = desired;
      img.dataset.p72bPhotoKind = kind;
      img.dataset.p521PhotoReady = "true";
      img.dataset.p521PhotoSource = validHttps(photo.source);
      img.hidden = false;
      img.loading = "eager";
      img.decoding = "async";
      img.classList.remove("p521-image-failed", "p521-photo-unavailable", "p521-hero-unavailable");
      img.classList.add("p521-image-loading");
      img.alt = kind === "editorial"
        ? (photo.title || "Japanese winter photograph") + " — editorial reference for " + resortName + "; not a verified photograph of this resort."
        : (photo.title || resortName + " ski-area photograph");

      if (img.matches("#profileHeroImage")) writeCredit($("#profileHeroCredit"), photo, kind);
      else writeRelatedCredit(img.closest(".profile-related-media"), photo, kind);

      img.onload = () => {
        img.hidden = false;
        img.classList.remove("p521-image-loading", "p521-image-failed");
        img.classList.add("p521-image-ready", "p72b-photo-ready");
        img.dataset.p521PhotoReady = "true";
      };
      img.onerror = () => {
        failed.add(desired);
        img.dataset.p72bFailedSources = JSON.stringify([...failed]);
        img.classList.remove("p521-image-loading");
        img.classList.add("p521-image-failed");
        attempt();
      };
      img.src = desired;
    };
    attempt();
  }

  let resortRecords = [];
  let resortById = new Map();
  let resortDataPromise = null;
  let photoLookupQueue = Promise.resolve();
  const requestedPhotoLookups = new Set();

  async function loadResortData() {
    if (!resortDataPromise) {
      resortDataPromise = (async () => {
        resortRecords = await (window.CJSnowData?.resorts?.() || Promise.resolve([]));
        resortById = new Map(resortRecords.map(resort => [resort.id, resort]));
        return resortRecords;
      })().catch(error => {
        resortDataPromise = null;
        throw error;
      });
    }
    return resortDataPromise;
  }

  function getResortName(id, card) {
    return resortById.get(id)?.name ||
      $(".profile-related-body b", card || document)?.textContent?.trim() ||
      (id || "Ski resort").replace(/-/g, " ");
  }
  function profileImageTargets() {
    const targets = [];
    const hero = $("#profileHeroImage");
    if (hero && currentId) targets.push({ id: currentId, img: hero });
    $$(".profile-related-card").forEach(card => {
      const img = $(".profile-related-media img", card);
      if (!img) return;
      let id = "";
      try { id = new URL(card.getAttribute("href") || "", location.href).searchParams.get("id") || ""; }
      catch (_) {}
      if (id) targets.push({ id, img, card });
    });
    return targets;
  }

  function refreshVisibleImages() {
    profileImageTargets().forEach(target => {
      const chosen = sourceCandidates(target.id);
      applyCandidateList(
        target.img,
        target.id,
        getResortName(target.id, target.card),
        chosen.photos,
        chosen.kind
      );
    });
  }

  async function ensureDestinationLookups() {
    try {
      await loadResortData();
      const ids = [...new Set(profileImageTargets().map(target => target.id))];
      for (const id of ids) {
        if (requestedPhotoLookups.has(id)) continue;
        requestedPhotoLookups.add(id);
        const job = photoLookupQueue.then(async () => {
          const resort = resortById.get(id);
          if (!resort || typeof window.loadResortPhoto !== "function") return;
          try {
            await window.loadResortPhoto(resort);
          } catch (error) {
            console.warn("Phase 72.2B destination photo search failed for " + resort.name + ":", error);
          }
          refreshVisibleImages();
        });
        photoLookupQueue = job.catch(error => {
          console.warn("Phase 72.2B photo lookup queue failed:", error);
        });
      }
      await photoLookupQueue;
    } catch (error) {
      console.warn("Phase 72.2B profile photo bridge could not load resort data:", error);
    }
    refreshVisibleImages();
  }

  function start() {
    const mount = $("#profileMount");
    if (!mount) return;
    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(() => {
        queued = false;
        refreshVisibleImages();
        ensureDestinationLookups();
      });
    };
    const observer = new MutationObserver(schedule);
    observer.observe(mount, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "hidden"]
    });
    refreshVisibleImages();
    ensureDestinationLookups();
    [700, 1800, 3800, 7000, 12000, 20000].forEach(delay => window.setTimeout(schedule, delay));
    window.addEventListener("pageshow", schedule);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) schedule();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
